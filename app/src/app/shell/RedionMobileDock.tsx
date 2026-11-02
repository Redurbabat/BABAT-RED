import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ChevronUp } from "lucide-react";
import type { TabId } from "../redOsSpaces";
import { TabBar, type TabBarItem } from "../../touch/navigation/TabBar";
import { lockAxis, slopFor } from "../../touch/gesture/axisLock";
import type { GlyphName } from "../../touch/icons/Glyph";
import { RedDomainIcon } from "../../components/red-os/RedDomainIcon";
import { QUIET_AREAS, type QuietAreaId, wegBeschriftung } from "./quietAreas";
import { dockDestinations, isUpwardDockGesture } from "./redionDockModel";
import {
  ORBIT_PIN_LIMIT, ORBIT_PIN_STORAGE_KEY, ORBIT_SHORTCUTS, readOrbitPins, toggleOrbitPin,
} from "./orbitDockModel";
import "./RedionMobileDock.css";

/**
 * Redion-inspired mobile dock.
 *
 * The existing Touch-Kit TabBar owns horizontal dragging, its spring animation,
 * keyboard tab navigation and the moving selection material. This component
 * owns only the upward hand-off to a context-sensitive destination shelf.
 *
 * A normal tap navigates immediately; a long press never opens the shelf.
 * The shelf appears only after an upward pointer gesture (or ArrowUp for
 * keyboard users), and release on a shelf destination activates it once.
 * All routes come from QUIET_AREAS: no second list of app destinations.
 */
const GLYPHS: Record<QuietAreaId, GlyphName> = {
  heute: "house",
  lernen: "book-open",
  wissen: "brain",
  koerper: "heart",
  mehr: "more",
};

type Props = {
  activeArea: QuietAreaId;
  moreOpen: boolean;
  theme: "light" | "dark" | "system";
  badgeCounts: Record<string, number>;
  onNavigate: (tab: TabId) => void;
  onMore: () => void;
  onCloseMore: () => void;
};

type TouchStart = {
  id: number;
  x: number;
  y: number;
  area: QuietAreaId;
  raised: boolean;
  /** Once the pointer settles sideways, it must NEVER become a shelf gesture. */
  axis: "x" | "y" | null;
};

export function RedionMobileDock({
  activeArea, moreOpen, theme, badgeCounts, onNavigate, onMore, onCloseMore,
}: Props) {
  const [shelfArea, setShelfArea] = useState<QuietAreaId | null>(null);
  const [aimed, setAimed] = useState(-1);
  const [pins, setPins] = useState(readOrbitPins);
  const [editPins, setEditPins] = useState(false);
  const start = useRef<TouchStart | null>(null);
  const shelfAreaRef = useRef<QuietAreaId | null>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const keyboardOrigin = useRef<HTMLButtonElement | null>(null);
  const suppressClickUntil = useRef(0);

  const current = moreOpen ? "mehr" : activeArea;
  const area = QUIET_AREAS.find((item) => item.id === shelfArea);
  const destinations = shelfArea ? dockDestinations(shelfArea) : [];

  const closeShelf = () => {
    shelfAreaRef.current = null;
    keyboardOrigin.current = null;
    setShelfArea(null);
    setAimed(-1);
    setEditPins(false);
  };
  const showShelf = (id: QuietAreaId) => {
    // Re-read pins as desktop and mobile layouts may coexist across resize.
    setPins(readOrbitPins());
    const candidate = QUIET_AREAS.find((item) => item.id === id);
    if (!candidate?.entries.length) return;
    shelfAreaRef.current = id;
    setShelfArea(id);
    setAimed(-1);
    setEditPins(false);
  };

  const togglePin = (tab: TabId) => {
    const next = toggleOrbitPin(pins, tab);
    try { localStorage.setItem(ORBIT_PIN_STORAGE_KEY, JSON.stringify(next)); } catch { /* private browsing */ }
    setPins(next);
  };

  const navigate = (tab: TabId) => {
    const origin = keyboardOrigin.current;
    closeShelf();
    onCloseMore();
    onNavigate(tab);
    // Menu buttons are unmounted when the shelf closes. Keyboard users must
    // never be left focused on a detached element after choosing a destination.
    if (origin) requestAnimationFrame(() => {
      if (origin.isConnected) origin.focus();
    });
  };
  const chooseArea = (id: QuietAreaId) => {
    closeShelf();
    const destination = QUIET_AREAS.find((item) => item.id === id);
    if (!destination) return;
    if (destination.entryTab === null) onMore();
    else navigate(destination.entryTab);
  };

  // Deep links and navigation outside the dock always close a stale shelf.
  useEffect(() => { closeShelf(); }, [activeArea, moreOpen]);
  // A short upward flick should leave the second dock open. The user can
  // dismiss it by tapping outside, using the close control or pressing Escape.
  useEffect(() => {
    if (!shelfArea) return;
    const dismissOutside = (event: globalThis.PointerEvent) => {
      if (!dockRef.current?.contains(event.target as Node)) closeShelf();
    };
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [shelfArea]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === ORBIT_PIN_STORAGE_KEY) setPins(readOrbitPins());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const items: TabBarItem<QuietAreaId>[] = QUIET_AREAS.map((item) => ({
    value: item.id,
    label: item.label,
    ariaLabel: item.id === "mehr" ? wegBeschriftung(item) : undefined,
    icon: GLYPHS[item.id],
    badge: item.id === "mehr" ? undefined
      : item.legacyDomainIds.reduce((sum, id) => sum + (badgeCounts[id] ?? 0), 0) || undefined,
  }));

  const atDestination = (x: number, y: number): number => {
    const shelf = shelfRef.current;
    if (!shelf) return -1;
    const dockBox = dockRef.current?.getBoundingClientRect();
    const buttons = Array.from(shelf.querySelectorAll<HTMLButtonElement>("[data-redion-target]"));
    return buttons.findIndex((button) => {
      // The shelf is animated with translate/scale on entry. Bounding boxes of
      // its children shrink/move during that animation, so a quick swipe can
      // hit the wrong tab. Offset geometry stays fixed throughout the effect.
      // In non-layout test environments, use the normal DOM rect as fallback.
      const hasLayout = !!dockBox?.width && shelf.offsetWidth > 0 &&
        button.offsetWidth > 0 && button.offsetHeight > 0;
      const r = hasLayout
        ? { left: dockBox!.left + shelf.offsetLeft + button.offsetLeft,
            top: dockBox!.top + shelf.offsetTop + button.offsetTop,
            width: button.offsetWidth, height: button.offsetHeight }
        : button.getBoundingClientRect();
      return x >= r.left && x <= r.left + r.width &&
        y >= r.top - 8 && y <= r.top + r.height + 8;
    });
  };

  const onDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0 || start.current) return;
    const node = event.target;
    if (!(node instanceof Element)) return;
    const tab = node.closest<HTMLButtonElement>(".ui-touch-tabbar-tab");
    const index = tab ? Array.from(tab.parentElement?.querySelectorAll(".ui-touch-tabbar-tab") ?? []).indexOf(tab) : -1;
    const option = QUIET_AREAS[index];
    if (!option) return;
    // A new physical press is never the synthetic click from the last swipe.
    suppressClickUntil.current = 0;
    start.current = { id: event.pointerId, x: event.clientX, y: event.clientY, area: option.id, raised: false, axis: null };
  };

  const onMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = start.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    // Share the very same initial direction lock used by Touch-Kit's spring
    // bar: a side drag must never turn into an upward shelf halfway through.
    gesture.axis ??= lockAxis(dx, dy, slopFor(event.pointerType));
    if (gesture.axis !== "y") return;
    if (!gesture.raised && isUpwardDockGesture(dx, dy)) {
      gesture.raised = true;
      showShelf(gesture.area);
    }
    if (gesture.raised && shelfAreaRef.current) {
      setAimed(atDestination(event.clientX, event.clientY));
    }
  };

  const onUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = start.current;
    if (!gesture || gesture.id !== event.pointerId) return;
    start.current = null;
    if (!gesture.raised) return; // Touch-Kit owns ordinary taps and horizontal drags.
    // Let the release reach Touch-Kit's usePress so its pressed visual
    // clears. TabBar already ignores the locked vertical gesture; the
    // synthetic click (if any) is suppressed separately below.
    suppressClickUntil.current = Date.now() + 450;
    const id = atDestination(event.clientX, event.clientY);
    const option = QUIET_AREAS.find((item) => item.id === shelfAreaRef.current);
    const chosen = id >= 0 ? option?.entries[id] : undefined;
    if (chosen) navigate(chosen.tab);
    // Otherwise keep the second dock open: a regular upward flick reveals the
    // shortcuts for an intentional second tap, instead of flashing and closing.
  };

  const onCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (start.current?.id !== event.pointerId) return;
    start.current = null;
    closeShelf();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && shelfAreaRef.current) {
      event.preventDefault();
      const origin = keyboardOrigin.current;
      closeShelf();
      requestAnimationFrame(() => {
        if (origin?.isConnected) origin.focus();
        else dockRef.current?.querySelector<HTMLButtonElement>('.ui-touch-tabbar-tab[aria-current="page"]')?.focus();
      });
      return;
    }
    if (event.key !== "ArrowUp" || shelfAreaRef.current) return;
    const node = event.target;
    if (!(node instanceof Element)) return;
    const tab = node.closest(".ui-touch-tabbar-tab");
    if (!tab) return;
    const tabIndex = Array.from(tab.parentElement?.querySelectorAll(".ui-touch-tabbar-tab") ?? []).indexOf(tab);
    const focusedArea = QUIET_AREAS[tabIndex]?.id;
    if (!focusedArea) return;
    event.preventDefault();
    keyboardOrigin.current = tab as HTMLButtonElement;
    showShelf(focusedArea);
    requestAnimationFrame(() => shelfRef.current?.querySelector<HTMLButtonElement>("[data-redion-target]")?.focus());
  };

  const onShelfKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const buttons = Array.from(shelfRef.current?.querySelectorAll<HTMLButtonElement>("[data-redion-target]") ?? []);
    const active = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
      : (active + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length;
    event.preventDefault();
    buttons[next]?.focus();
    setAimed(next);
  };

  return (
    <div
      ref={dockRef}
      className="redion-mobile-dock ui-touch-root"
      data-ui-theme={theme}
      data-shelf-open={shelfArea ? "true" : "false"}
      onPointerDownCapture={onDown}
      onPointerMoveCapture={onMove}
      onPointerUpCapture={onUp}
      onPointerCancelCapture={onCancel}
      onLostPointerCapture={onCancel}
      onKeyDownCapture={onKeyDown}
      onClickCapture={(event) => {
        // Native keyboard/VoiceOver activation has detail=0 and must not be
        // swallowed just because it follows a previous touch gesture.
        if (event.detail !== 0 && Date.now() < suppressClickUntil.current &&
            event.target instanceof Element && event.target.closest(".ui-touch-tabbar-tab")) {
          event.preventDefault();
          event.stopPropagation();
          suppressClickUntil.current = 0;
          return;
        }
        // Touch-Kit intentionally ignores reselecting the active tab; Redion's
        // direct-tap contract also opens its main destination on a re-tap.
        const target = event.target;
        const tab = target instanceof Element ? target.closest<HTMLButtonElement>('.ui-touch-tabbar-tab[aria-current="page"]') : null;
        if (tab) chooseArea(current);
      }}
    >
      {area && destinations.length > 0 && (
        <div ref={shelfRef} className="redion-dock-shelf" role="menu"
          aria-label={area.label + " – Schnellziele"} onKeyDown={onShelfKeyDown}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) closeShelf();
          }}>
          <div className="redion-dock-preview" aria-hidden="true">
            <small>{area.label}</small>
            <strong>{aimed >= 0 ? destinations[aimed]?.label : "Nach oben ziehen · Ziel wählen"}</strong>
          </div>
          <div className="redion-dock-shelf-items">
            {destinations.map((entry, index) => (
              <button key={entry.tab} type="button" role="menuitem" data-redion-target={entry.tab}
                data-aimed={aimed === index || undefined} aria-label={entry.label}
                onPointerEnter={() => setAimed(index)} onPointerLeave={() => setAimed(-1)}
                onClick={() => navigate(entry.tab)}>
                <RedDomainIcon domainId={entry.legacyDomainId} size={19} />
                <span>{entry.label}</span>
              </button>
            ))}
          </div>
          <div className="redion-dock-favorites" aria-label="Dein persönliches zweites Dock">
              <div className="redion-dock-favorites-header">
                <span className="redion-dock-favorites-label">ORBIT / DEINE FAVORITEN</span>
                <div className="redion-dock-shelf-actions">
                  <button type="button" className="redion-dock-edit" aria-expanded={editPins}
                    onClick={() => setEditPins((value) => !value)}>{editPins ? "Fertig" : "Anpassen"}</button>
                  <button type="button" className="redion-dock-close" aria-label="Zweites Dock schließen"
                    onClick={closeShelf}>Schließen</button>
                </div>
              </div>
              <div className="redion-dock-favorites-list">
                {pins.length === 0 && <span className="redion-dock-empty">Keine Favoriten – tippe auf Anpassen.</span>}
                {pins.map((tab) => {
                  const pin = ORBIT_SHORTCUTS.find((entry) => entry.tab === tab);
                  if (!pin) return null;
                  return (
                    <button key={tab} type="button" role="menuitem" className="redion-dock-favorite"
                      aria-label={`${pin.label} als Favorit öffnen`} onClick={() => navigate(pin.tab)}>
                      <RedDomainIcon domainId={pin.legacyDomainId} size={16} />
                      <span>{pin.label}</span>
                    </button>
                  );
                })}
              </div>
              {editPins && (
                <div className="redion-dock-pin-editor" role="group" aria-label="Schnellzugriffe dieses Bereichs anpassen">
                  {destinations.map((item) => (
                    <button key={item.tab} type="button" onClick={() => togglePin(item.tab)}
                      aria-pressed={pins.includes(item.tab)}
                      disabled={!pins.includes(item.tab) && pins.length >= ORBIT_PIN_LIMIT}>
                      {pins.includes(item.tab) ? "−" : "+"} {item.label}
                    </button>
                  ))}
                </div>
              )}
          </div>
        </div>
      )}
      <button type="button" className="redion-dock-lift" aria-expanded={!!shelfArea}
        aria-label={shelfArea ? "Zweites Dock schließen" : "Zweites Dock mit Schnellzugriffen öffnen"}
        onClick={() => shelfArea ? closeShelf() : showShelf(current)}>
        <ChevronUp size={15} aria-hidden="true" />
      </button>
      <span id="redion-dock-help" className="ui-touch-visually-hidden">Mit Pfeil nach oben die Schnellziele des gewählten Bereichs öffnen. Auf Touchgeräten den Reiter nach oben ziehen.</span>
      <TabBar
        aria-describedby="redion-dock-help"
        variant="floating"
        label="BABAT RED Hauptnavigation"
        items={items}
        value={current}
        onChange={chooseArea}
      />
    </div>
  );
}
