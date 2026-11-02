import { useEffect, useRef, useState, type DragEvent, type PointerEvent } from "react";
import { ArrowUp, Grip, Plus, Search, Star, X } from "lucide-react";
import type { TabId } from "../redOsSpaces";
import { RedDomainIcon } from "../../components/red-os/RedDomainIcon";
import { RedModuleIcon } from "../../components/red-os/RedModuleIcon";
import { QUIET_AREAS, type QuietAreaId } from "./quietAreas";
import { isUpwardDockGesture } from "./redionDockModel";
import {
  ORBIT_DEFAULT_PINS, ORBIT_PIN_STORAGE_KEY, ORBIT_PIN_LIMIT,
  ORBIT_SHORTCUTS, readOrbitPins, reorderOrbitPin, toggleOrbitPin,
} from "./orbitDockModel";
import "./RedOrbitDock.css";

interface Props {
  activeArea: QuietAreaId;
  activeTab: TabId;
  onNavigate: (tab: TabId) => void;
  onMore: () => void;
  onSearch: () => void;
}


/**
 * Desktop counterpart of the existing iPhone swipe shelf. Routes are shared
 * with Quiet Shell; favorites are a presentation preference, not a second router.
 * No OS APIs or server calls; storage stays local to the current profile.
 */
export function RedOrbitDock({ activeArea, activeTab, onNavigate, onMore, onSearch }: Props) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<QuietAreaId>(activeArea);
  const [pins, setPins] = useState<TabId[]>(readOrbitPins);
  const [dragged, setDragged] = useState<TabId | null>(null);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const dock = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try { localStorage.setItem(ORBIT_PIN_STORAGE_KEY, JSON.stringify(pins)); } catch { /* browser storage may be disabled */ }
  }, [pins]);

  // A change to a different domain updates the default shelf filter, but never
  // closes a shelf while the user is selecting or rearranging destinations.
  useEffect(() => { if (!open) setFilter(activeArea); }, [activeArea, open]);

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if (!(event.ctrlKey && event.altKey && event.key.toLowerCase() === "o")) return;
      const target = event.target;
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      event.preventDefault();
      setFilter(activeArea);
      setOpen(value => !value);
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [activeArea]);

  useEffect(() => {
    if (!open) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      opener.current?.focus();
    };
    const onOutsideClick = (event: PointerEvent) => {
      if (!dock.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    window.addEventListener("pointerdown", onOutsideClick);
    return () => {
      window.removeEventListener("keydown", onEscape);
      window.removeEventListener("pointerdown", onOutsideClick);
    };
  }, [open]);

  function navigate(tab: TabId) {
    setOpen(false);
    onNavigate(tab);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (!(event.target instanceof Element) || !event.target.closest(".red-orbit-base")) return;
    start.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const origin = start.current;
    start.current = null;
    if (origin?.id === event.pointerId && isUpwardDockGesture(event.clientX - origin.x, event.clientY - origin.y)) {
      event.preventDefault();
      setFilter(activeArea);
      setOpen(true);
    }
  }

  function onDragStart(event: DragEvent<HTMLButtonElement>, tab: TabId) {
    setDragged(tab);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", tab);
  }

  function onDrop(event: DragEvent<HTMLElement>, target: TabId | "add") {
    event.preventDefault();
    // Never accept an external drag payload as app state.
    const tab = dragged;
    setDragged(null);
    if (!tab) return;
    if (target === "add") setPins((current) => current.includes(tab) ? current : toggleOrbitPin(current, tab));
    else setPins((current) => reorderOrbitPin(current, tab, target));
  }

  return (
    <nav className="red-orbit" aria-label="Orbit Dock: Bereiche und Schnellzugriffe" ref={dock}
      data-open={open ? "true" : "false"}
      data-dragging={dragged ? "true" : "false"}
      onPointerDown={onPointerDown} onPointerUp={onPointerUp}
      onPointerCancel={() => { start.current = null; }}>
      {open && (
        <div id="red-orbit-shortcuts" className="red-orbit-shelf" role="region" aria-label="Zweites Dock: Schnellzugriffe">
          <div className="red-orbit-shelf-header">
            <div className="red-orbit-shelf-title"><span>ORBIT / 02</span><strong>Schnellzugriffe</strong></div>
            <span className="red-orbit-hint">Ziehen · Sortieren · Strg+Alt+O</span>
            <button type="button" className="red-orbit-close" onClick={() => { setOpen(false); opener.current?.focus(); }} aria-label="Zweites Dock schließen"><X size={16} /></button>
          </div>
          <div className="red-orbit-filters" role="group" aria-label="Schnellzugriffe filtern">
            {QUIET_AREAS.map((area) => (
              <button key={area.id} type="button" onClick={() => setFilter(area.id)}
                aria-pressed={filter === area.id} className={filter === area.id ? "selected" : ""}>
                <RedDomainIcon domainId={area.iconDomainId} size={15} />{area.label}
              </button>
            ))}
          </div>
          <div className="red-orbit-destinations">
            {ORBIT_SHORTCUTS.filter((entry) => entry.areaId === filter).map((entry) => (
              <div className="red-orbit-destination" key={entry.tab}>
                <button type="button" className="red-orbit-dest-link" onClick={() => navigate(entry.tab)}
                  draggable onDragStart={(event) => onDragStart(event, entry.tab)} onDragEnd={() => setDragged(null)}>
                  <RedModuleIcon tab={entry.tab} domainId={entry.legacyDomainId} size={19} />
                  <span>{entry.label}</span>
                </button>
                <button type="button" className="red-orbit-pin" aria-pressed={pins.includes(entry.tab)}
                  disabled={!pins.includes(entry.tab) && pins.length >= ORBIT_PIN_LIMIT}
                  title={pins.includes(entry.tab) ? "Aus dem Dock lösen" : "Im Dock anheften"}
                  aria-label={`${entry.label} ${pins.includes(entry.tab) ? "lösen" : "anheften"}`}
                  onClick={() => setPins((current) => toggleOrbitPin(current, entry.tab))}>
                  {pins.includes(entry.tab) ? <Star size={16} fill="currentColor" /> : <Plus size={16} />}
                </button>
              </div>
            ))}
          </div>
          <div className="red-orbit-shelf-bottom">
            <p className="red-orbit-shelf-foot">{pins.length} von {ORBIT_PIN_LIMIT} Plätzen belegt · Verschieben per Drag &amp; Drop</p>
            <button className="red-orbit-reset" type="button" onClick={() => setPins([...ORBIT_DEFAULT_PINS])}
              disabled={pins.join("|") === ORBIT_DEFAULT_PINS.join("|")}>Zurücksetzen</button>
          </div>
        </div>
      )}
      <div className="red-orbit-base">
        <span className="red-orbit-light" aria-hidden="true" />
        <div className="red-orbit-primary" aria-label="Bereiche">
          {QUIET_AREAS.map((area) => (
            <button key={area.id} type="button" className="red-orbit-area"
              data-current={area.id === activeArea || undefined}
              aria-label={area.entryTab ? `${area.label} öffnen` : "Alle Apps öffnen"}
              title={area.label} onClick={() => area.entryTab ? navigate(area.entryTab) : onMore()}>
              <RedDomainIcon domainId={area.iconDomainId} size={21} />
              <span>{area.label}</span>
            </button>
          ))}
        </div>
        <span className="red-orbit-separator" aria-hidden="true" />
        <div className="red-orbit-pins" aria-label="Angeheftete Schnellzugriffe">
          {pins.map((tab) => {
            const entry = ORBIT_SHORTCUTS.find((shortcut) => shortcut.tab === tab);
            if (!entry) return null;
            return <button type="button" key={tab} className="red-orbit-favorite"
              draggable onDragStart={(event) => onDragStart(event, tab)} onDragEnd={() => setDragged(null)}
              onDragOver={(event) => { if (dragged) event.preventDefault(); }} onDrop={(event) => onDrop(event, tab)}
              aria-current={activeTab === tab ? "page" : undefined}
              title={`${entry.label} · Ziehen zum Sortieren`}
              aria-label={`${entry.label} öffnen. Zum Sortieren ziehen.`}
              onKeyDown={(event) => {
                if (!event.altKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
                event.preventDefault();
                const index = pins.indexOf(tab);
                const target = pins[index + (event.key === "ArrowLeft" ? -1 : 1)];
                if (target) setPins((current) => reorderOrbitPin(current, tab, target));
              }}
              onClick={() => navigate(tab)}>
              <RedModuleIcon tab={tab} domainId={entry.legacyDomainId} size={19} />
            </button>;
          })}
          <button className="red-orbit-add" type="button" aria-label="Schnellzugriff hinzufügen oder verwalten"
            title="Schnellzugriffe anpassen" onClick={() => setOpen((value) => !value)}
            onDragOver={(event) => { if (dragged) event.preventDefault(); }} onDrop={(event) => onDrop(event, "add")}>
            <Plus size={16} />
          </button>
        </div>
        <span className="red-orbit-separator" aria-hidden="true" />
        <button type="button" className="red-orbit-search" aria-label="Schnellsuche öffnen" title="Suche · Strg/⌘ K" onClick={onSearch}><Search size={19} /></button>
        <button type="button" className="red-orbit-toggle" ref={opener} aria-expanded={open}
          aria-label={open ? "Zweites Dock schließen" : "Zweites Dock öffnen"}
          aria-controls={open ? "red-orbit-shortcuts" : undefined} aria-describedby="red-orbit-shortcut-info" title="Nach oben ziehen, klicken oder Strg+Alt+O" onClick={() => setOpen((value) => !value)}>
          <ArrowUp size={15} className="red-orbit-up" /><Grip size={15} />
        </button>
      </div>
      <span id="red-orbit-shortcut-info" className="red-orbit-visually-hidden">
        Das zweite Dock durch Ziehen nach oben oder über den Pfeil öffnen. Angeheftete Symbole lassen sich ziehen oder mit Alt und Pfeiltasten sortieren.
      </span>
    </nav>
  );
}
