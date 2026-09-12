import type React from "react";
import { lazy, Suspense, useEffect, useMemo, useState, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Focus, Grid3X3, Menu, Minimize2, PanelLeftClose, PanelLeftOpen, Search, X } from "lucide-react";
import { useDB } from "../hooks/useDB";
import { saveProfil, toggleDark } from "../apps/settings/einstellungen/services/EinstellungenService";
import type { SpaceId, TabId } from "./redOsSpaces";
import { SIGNATUR_ART } from "./redOsSpaces";
import { DOMAINS, domainHome, domainVonTab } from "../registry/navigationRegistry";
import { immersionsTabLabel, immersionsDomainLabel } from "../settings/immersion";
import { ATMO_EVENT, leseAtmosphaere } from "../settings/atmosphaere";
import { weltVorschau } from "../settings/domainAtmos";
import { alleTabsMitMeta } from "../registry/navigationRegistry";
import { t } from "../settings/i18n";
import { gargantuaAn, signaturAn, useRedLook } from "../settings/redLook";
import { useAktiveApp, setAktiveApp, type AktiveApp } from "../settings/appModus";
import { merkeApp } from "../settings/appVerlauf";
import { normalisiereBereichTab } from "../settings/appCatalog";
import { leseLetzteBereichsSeite } from "../settings/appLetzteSeite";
import { RedAppSwitcher } from "../components/red-os/RedAppSwitcher";
import { spieleWechsel } from "../settings/redSound";
import { useSpaceMedien } from "../settings/spaceMedia";
import { MiniPlayer } from "../apps/home/music/components/MiniPlayer";
import { RedDomainIcon } from "../components/red-os/RedDomainIcon";
import { RedModuleIcon } from "../components/red-os/RedModuleIcon";
import { RedProfilePopover } from "../components/red-os/RedProfilePopover";
import { RedScrollTopButton } from "../components/red-os/RedScrollTopButton";
import { RedShortcutsOverlay } from "../components/red-os/RedShortcutsOverlay";
import { RedUndoSnackbar } from "../components/red-os/RedUndoSnackbar";
import { RedDesktopDomainNavigation } from "./shell/RedDesktopDomainNavigation";
import { navigationGroups } from "./shell/navigationGroups";
import { BRAND_SLOT_NOTIFICATIONS, TOPBAR_SLOT_CAPTURE, TOPBAR_SLOT_NOTIFICATIONS } from "./shell/shellSlots";
import { useVisualIntensity } from "../settings/visualIntensity";
import { wendeDomaenenMix } from "../apps/settings/palette/PaletteService";
import {
  domainForLegacyDomain,
  domainRegistry,
  primaryMobileNavigation,
  type DomainId,
  type LegacyDomainId,
} from "../kernel/registry/domainRegistry";
import "../components/red-os/RedOsShellV2.css";
import "../components/red-os/RedOsShellMobile.css";
import "../components/red-os/RedLivingGraphite.css";
import "./shell/red-shell-2031.css";
import "./shell/red-design-system.css";

const RedMoreLauncher = lazy(() => import("./shell/RedMoreLauncher").then((module) => ({ default: module.RedMoreLauncher })));
const RedOsCommandPalette = lazy(() => import("./RedOsCommandPalette").then((module) => ({ default: module.RedOsCommandPalette })));
const RedQuickCapture = lazy(() => import("./shell/RedQuickCapture").then((module) => ({ default: module.RedQuickCapture })));
const RedKernelStatusBanner = lazy(() => import("./shell/RedKernelStatusBanner").then((module) => ({ default: module.RedKernelStatusBanner })));
const RedNotificationCenter = lazy(() => import("./shell/RedNotificationCenter").then((module) => ({ default: module.RedNotificationCenter })));
const RedMobileDomainNavigation = lazy(() => import("./shell/RedMobileDomainNavigation").then((module) => ({ default: module.RedMobileDomainNavigation })));
const RedBoot = lazy(() => import("../components/red-os/RedBoot").then((module) => ({ default: module.RedBoot })));
/* 🎚️ Ambient-Ebenen sind optional und gehören nicht in den Boot-Chunk.
 * Sie werden erst geladen, wenn die gewählte Intensität sie wirklich rendert. */
const AtmosphaereHintergrund = lazy(() => import("../components/wow/AtmosphaereHintergrund").then((module) => ({ default: module.AtmosphaereHintergrund })));
const DomainAtmosphaere = lazy(() => import("../components/wow/DomainAtmosphaere").then((module) => ({ default: module.DomainAtmosphaere })));
const AuroraBackground = lazy(() => import("../components/wow/AuroraBackground").then((module) => ({ default: module.AuroraBackground })));
const Gargantua = lazy(() => import("../components/wow/Gargantua").then((module) => ({ default: module.Gargantua })));
const ParallaxTiefe = lazy(() => import("../components/wow/ParallaxTiefe").then((module) => ({ default: module.ParallaxTiefe })));
const SpaceSignatur = lazy(() => import("../components/wow/SpaceSignatur").then((module) => ({ default: module.SpaceSignatur })));
const SpaceHintergrund = lazy(() => import("../components/wow/SpaceHintergrund").then((module) => ({ default: module.SpaceHintergrund })));
const FpsOverlay = lazy(() => import("../apps/settings/system/FpsOverlay").then((module) => ({ default: module.FpsOverlay })));

type RedOsShellProps = {
  activeSpace: SpaceId;
  activeTab: TabId;
  activeDomainId?: DomainId;
  activeSectionId?: string;
  onSpaceChange: (space: SpaceId) => void;
  onNavigate: (tab: TabId, domainId?: DomainId) => void;
  children: React.ReactNode;
};

const COLLAPSE_KEY = "redOs.sidebarCollapsed";
const SEKTION_KEY = "redOs.sektionZu";

function leseSektionZu(): Record<string, boolean> {
  try {
    const roh = JSON.parse(localStorage.getItem(SEKTION_KEY) ?? "{}");
    return roh && typeof roh === "object" ? roh : {};
  } catch {
    return {};
  }
}

export function RedOsShell({ activeSpace, activeTab, activeDomainId, activeSectionId, onSpaceChange, onNavigate, children }: RedOsShellProps) {
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem(COLLAPSE_KEY);
    return saved === null ? true : saved === "1";
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false); // ⌨ Welle 7: Kürzel-Overlay
  const aktiveApp = useAktiveApp();
  const appModus = aktiveApp !== "alle";
  const aktiveAppDomain = aktiveApp === "alle" ? null : domainVonTab(aktiveApp);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const waehleApp = (app: AktiveApp) => {
    setSwitcherOpen(false);
    setProfileOpen(false);
    if (app === "alle") {
      setAktiveApp("alle");
      onNavigate("dashboard");
      return;
    }
    const appHome = normalisiereBereichTab(app);
    const ziel = app === appHome ? leseLetzteBereichsSeite(appHome) : app;
    setAktiveApp(appHome);
    merkeApp(appHome);
    onNavigate(ziel);
  };

  // 500er #24: Go-Shortcuts — „g" und dann d/l/f/h/k/b/s springt in den Bereich
  // (nur außerhalb von Eingabefeldern, ohne Modifier). Welle 7 ergänzt bare-key
  // ? (Kürzel-Übersicht) sowie n/w (Brain/Health) — konsistent mit dem g-Muster.
  useEffect(() => {
    let gGedrueckt = 0;
    const ZIELE: Record<string, TabId> = {
      d: "dashboard", l: "lexis", f: "finance", h: "health",
      k: "kalender", b: "knowledge", s: "settings",
    };
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const jetzt = Date.now();
      if (e.key === "g") { gGedrueckt = jetzt; return; }
      if (gGedrueckt && jetzt - gGedrueckt < 1500) {
        const ziel = ZIELE[e.key];
        if (ziel) { e.preventDefault(); onNavigate(ziel); }
        gGedrueckt = 0;
        return; // als Teil des g-Akkords verbraucht
      }
      // Bare-Key-Kürzel (nur ohne vorangestelltes g) — sicher: Overlay + Navigation.
      if (e.key === "?") { e.preventDefault(); setShortcutsOpen(true); return; }
      if (e.key === "n") { e.preventDefault(); onNavigate("knowledge"); return; }
      if (e.key === "w") { e.preventDefault(); onNavigate("health"); return; }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onNavigate]);
  // 🎚 ARCH-007: Nav bei Modul-Flag-Änderung live aktualisieren.
  const [, setFlagStand] = useState(0);
  useEffect(() => {
    const f = () => setFlagStand((n) => n + 1);
    window.addEventListener("red-module-flags", f);
    window.addEventListener("red-immersion", f);
    window.addEventListener("red-favoriten", f);
    window.addEventListener("red-badges", f); // lazy nachgeladene Badge-Rechner sichtbar machen
    return () => { window.removeEventListener("red-module-flags", f); window.removeEventListener("red-immersion", f); window.removeEventListener("red-favoriten", f); window.removeEventListener("red-badges", f); };
  }, []);
  const [gridOpen, setGridOpen] = useState(false);
  // 📁 Einklappbare Modul-Sektion je Domäne (500er #30), Zustand gemerkt.
  const [sektionZu, setSektionZu] = useState<Record<string, boolean>>(() => leseSektionZu());
  const [fokus, setFokus] = useState(false); // 500er #488: Fokus-Modus (nur Inhalt)
  const [db, update] = useDB();

  // Scout S-193: Fällig-Summe aufs installierte PWA-Icon (Badging API).
  // Feature-Detection — Browser ohne Unterstützung ignorieren das still.
  useEffect(() => {
    const summe = Object.values(alleTabsMitMeta()).reduce((s, m) => s + (m?.badge?.(db) ?? 0), 0);
    const nav = navigator as Navigator & {
      setAppBadge?: (n?: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };
    try {
      if (summe > 0) void nav.setAppBadge?.(summe).catch(() => {});
      else void nav.clearAppBadge?.().catch(() => {});
    } catch { /* nicht unterstützt */ }
  }, [db]);

  // 🧭 11 Haupt-Domänen (navigationRegistry) statt ~59 Top-Level-Spaces.
  const domain = domainVonTab(activeTab);
  const wischRef = useRef<{ x: number; y: number } | null>(null); // #31 Edge-Wisch
  // 🪟 „g a" → App-Umschalter. Eigener, EINMALIG registrierter Listener (deps []),
  // damit das g-Timing nicht wie der Nav-g-Akkord bei jedem Render zurückgesetzt wird.
  useEffect(() => {
    let gTime = 0;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "g") { gTime = Date.now(); return; }
      if (e.key === "a" && gTime && Date.now() - gTime < 1200 && !appModus) {
        e.preventDefault();
        setSwitcherOpen(true);
      }
      gTime = 0; // jede andere Taste beendet den g-Akkord
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [appModus]);
  // 🌌 Atmosphäre (Nutzer-Auftrag): gewählte Farbwelt hinter den Glas-Karten.
  const [atmo, setAtmo] = useState(() => leseAtmosphaere());
  useEffect(() => {
    const f = () => setAtmo(leseAtmosphaere());
    window.addEventListener(ATMO_EVENT, f);
    return () => window.removeEventListener(ATMO_EVENT, f);
  }, []);
  const sectionCompact = !!sektionZu[activeDomainId ?? domain.id];
  const activeModule = domain.module.find((item) => item.tab === activeTab);
  const activeModuleLabel = activeModule ? immersionsTabLabel(activeModule.tab, activeModule.label) : domain.shortLabel;
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, { stiffness: 150, damping: 28, mass: 0.25 });
  const look = useRedLook();
  // 🎚️ Eine Intensität steuert alle Ambient-Ebenen (settings/visualIntensity.ts).
  const intensitaet = useVisualIntensity();
  /* Reduced Motion nimmt Bewegung, nicht die Farbwelt: die Bereichs-Ebene ist
   * CSS-only und pausiert selbst (RED_VISUAL_STANDARD §13). */
  const ambienteAn = intensitaet !== "minimal";
  const gruppen = useMemo(() => navigationGroups(), []);
  const medien = useSpaceMedien();
  const medium = medien.get(activeSpace);
  // Öffnen eines Tabs; UI-Sound nur bei Domänen-Wechsel (Standard aus).
  const oeffne = (tab: TabId, contextDomainId?: DomainId) => {
    if (domainVonTab(tab).id !== domain.id) spieleWechsel();
    onNavigate(tab, contextDomainId);
  };

  useEffect(() => {
    localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
  }, [collapsed]);

  // 🌈 Gemischt-Modus (RED Palette): jeder Bereich seine eigene Farbe — beim
  // Domänen-Wechsel die passenden Akzent-Variablen setzen. Kein Effekt, wenn Mix aus.
  useEffect(() => {
    wendeDomaenenMix(domain.id);
  }, [domain.id]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        // Im Einzel-App-Modus wird die Palette auf die aktive Domaene begrenzt.
        // Der Wechsel in andere Bereiche bleibt exklusiv im Profil.
        setCommandOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
        setSwitcherOpen(false);
        setGridOpen(false);
        setFokus(false);
        setShortcutsOpen(false);
        setMoreOpen(false);
      }
      // ⏪ Tab-Verlauf (500er #36): der Hash-Router schreibt History-Einträge —
      // Alt+←/→ läuft deshalb einfach über die Browser-History.
      if (event.altKey && !event.ctrlKey && !event.metaKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        if (event.key === "ArrowLeft") history.back();
        else history.forward();
        return;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [appModus]);

  const activeKernelDomain = activeDomainId
    ? domainRegistry[activeDomainId]
    : domainForLegacyDomain(domain.id as LegacyDomainId);
  const activeKernelSection = activeKernelDomain.sections.find((section) => (
    section.id === activeSectionId || (!activeSectionId && section.legacyTab === activeTab)
  ));
  const shellStyle = { "--active-accent": activeKernelDomain.accent } as React.CSSProperties;
  const productDomains = Object.values(domainRegistry);
  const initials = useMemo(() => (db.profil.name || "RED").slice(0, 2).toUpperCase(), [db.profil.name]);
  // Perf: Badge-Funktionen (heutePlan, budgetUebersicht …) einmal je db-Update
  // rechnen statt bei JEDEM Render — die Mobile-Nav ist auch auf Desktop gemountet.
  const badgeSummen = useMemo(() => {
    const summen: Record<string, number> = {};
    for (const d of DOMAINS) summen[d.id] = d.module.reduce((s, m) => s + (m.badge?.(db) ?? 0), 0);
    return summen;
  }, [db]);

  return (
    <div
      className={`red-os-shell wow-shell${collapsed ? " is-collapsed" : ""}`}
      style={shellStyle}
      data-fokus={fokus ? "1" : undefined}
      data-app-modus={appModus ? "1" : undefined}
      data-active-app={aktiveAppDomain?.id}
      data-theme-mode={db.theme.mode || "dunkel"}
      data-atmo={atmo !== "graphit" ? atmo : undefined}
      data-domain={activeKernelDomain.id}
      data-red-effects={intensitaet}
      data-shell-version="2"
    >
      {/* neu #37: Skip-Link — erstes fokussierbares Element für Tastatur-Nutzer */}
      <a href="#red-hauptinhalt" className="red-skip-link" data-e2e="skip-link">Zum Inhalt springen</a>
      <motion.div
        className="red-scroll-progress"
        style={{ scaleX: reduceMotion ? scrollYProgress : smoothScrollProgress }}
        aria-hidden="true"
      />
      <Suspense fallback={null}><RedBoot enabled={!reduceMotion && look.anim !== "off"} name={db.profil.name}
        teaser={(() => {
          // 500er #485: Tagesziel-Teaser — heute anstehende Termine + offene Aufgaben
          const h = new Date();
          const isoHeute = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, "0")}-${String(h.getDate()).padStart(2, "0")}`;
          const termine = (db.kalender ?? []).filter((t) => t.date === isoHeute).length;
          const offen = (db.todos ?? []).filter((t) => !t.done).length;
          const teile = [
            termine > 0 ? `${termine} Termin${termine === 1 ? "" : "e"}` : "",
            offen > 0 ? `${offen} offene Aufgabe${offen === 1 ? "" : "n"}` : "",
          ].filter(Boolean);
          return teile.length ? `Heute: ${teile.join(" · ")}` : "";
        })()} /></Suspense>
      {/* 🎚️ Genau EINE Ambient-Ebene (RED_VISUAL_STANDARD §18). Welche, entscheidet
        * die Intensität: „minimal" rendert keine, „red" die ruhige Bereichs-Welt,
        * „cinematic" zusätzlich Signatur und Parallax. */}
      <Suspense fallback={null}>
        {intensitaet === "cinematic" && <ParallaxTiefe />}
        {ambienteAn && (medium ? (
          <SpaceHintergrund medium={medium} bewegt={!reduceMotion && look.anim !== "off"} />
        ) : atmo === "bereiche" ? (
          /* 🎭 Standard seit 2026-07-20: jeder Bereich hat seine eigene Welt */
          <DomainAtmosphaere domainId={domain.id} />
        ) : atmo !== "graphit" ? (
          <AtmosphaereHintergrund id={atmo} />
        ) : gargantuaAn(look) ? (
          <Gargantua bewegt={!reduceMotion && look.anim !== "off"} akzent={domain.accent} />
        ) : (
          <AuroraBackground accent={domain.accent} />
        ))}
        {intensitaet === "cinematic" && !appModus && !reduceMotion && signaturAn(look, activeSpace) && SIGNATUR_ART[activeSpace] && (
          <SpaceSignatur art={SIGNATUR_ART[activeSpace]!} akzent={domain.accent} />
        )}
      </Suspense>
      {intensitaet !== "minimal" && <div className="red-background" aria-hidden="true" />}
      <aside className="red-sidebar" aria-label="RED OS Spaces">
        <div className="red-brand">
          <button
            className="red-mobile-trigger"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label={mobileOpen ? "Navigation schließen" : "Navigation öffnen"}
            aria-expanded={mobileOpen}
            aria-controls="red-space-navigation"
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
          <div className="red-brand-mark">R</div>
          <div className="red-brand-copy">
            <strong>BABAT RED</strong>
            <span>Personal OS</span>
          </div>
          <button
            className="red-brand-search"
            onClick={() => setCommandOpen(true)}
            aria-label="Globale Suche öffnen"
            title="Suche (Strg/⌘ K)"
          >
            <Search size={16} />
          </button>
          {/* Mobile: Hinweise sitzen in der Brand-Zeile (Slot), nicht darüber. */}
          <span className="red-brand-slot" id={BRAND_SLOT_NOTIFICATIONS} />
          <button
            className="red-mobile-profile-button"
            onClick={() => {
              setSwitcherOpen(false);
              setProfileOpen((open) => !open);
            }}
            aria-haspopup="dialog"
            aria-expanded={profileOpen}
            aria-label="Profil und App-Wechsel öffnen"
            title="Profil und App-Wechsel"
          >
            <span>{db.profil.emoji || initials}</span>
          </button>
          <button
            className="red-collapse"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? "Sidebar ausklappen" : "Sidebar einklappen"}
            aria-expanded={!collapsed}
            title={collapsed ? "Sidebar ausklappen" : "Sidebar einklappen"}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        {/* 🧭 Elf Produkt-Apps in fünf lesbaren Gruppen (shell/navigationGroups.ts).
          * Die technische Domänen-Struktur bleibt unverändert — nur die sichtbare
          * Last sinkt. Jede Domäne steht in genau einer Gruppe (Test deckt das ab). */}
        <div id="red-space-navigation" className={`red-space-nav${mobileOpen ? " mobile-open" : ""}`}>
          {gruppen.map((gruppe) => (
            <div className="red-space-group" key={gruppe.id} role="group" aria-label={gruppe.label}>
              <p className="red-space-group-label" aria-hidden="true">{gruppe.label}</p>
              {gruppe.domains.map((item) => (
                <button
                  key={item.id}
                  className={`red-space-item${activeKernelDomain.id === item.id ? " active" : ""}`}
                  style={{ "--space-accent": item.accent } as React.CSSProperties}
                  aria-label={item.label}
                  aria-current={activeKernelDomain.id === item.id ? "page" : undefined}
                  onClick={() => {
                    oeffne(item.legacyEntryTab as TabId, item.id);
                    setMobileOpen(false);
                  }}
                  title={item.label}
                >
                  <span className="red-space-icon"><RedDomainIcon domainId={item.id} size={16} /></span>
                  <span className="red-space-label">{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>

      </aside>

      <section className="red-main-frame" data-active-tab={activeTab}
        /* 👉 500er #31: Edge-Wisch (von ganz links nach rechts, nur Touch) führt
         * vom Modul zurück zum Domänen-Home. Start MUSS am linken Rand (<24 px)
         * liegen, damit Canvas-Module (Graph/Spiele) nicht gestört werden. */
        onTouchStart={(e) => {
          const t = e.touches[0];
          wischRef.current = t && t.clientX < 24 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchEnd={(e) => {
          const start = wischRef.current;
          wischRef.current = null;
          if (!start) return;
          const t = e.changedTouches[0];
          if (!t) return;
          const dx = t.clientX - start.x, dy = Math.abs(t.clientY - start.y);
          const home = domainHome(domain);
          if (dx > 70 && dy < 60 && activeTab !== home) oeffne(home);
        }}>
        <header className="red-topbar">
          <div className="red-topbar-context">
            <span><RedDomainIcon domainId={activeKernelDomain.id} size={16} /></span>
            <div>
              <strong>{activeKernelDomain.label}</strong>
              <small title={activeKernelSection?.label ?? activeModuleLabel}>{activeKernelSection?.label ?? activeModuleLabel}</small>
            </div>
          </div>
          <button
            className="red-command-search"
            onClick={() => setCommandOpen(true)}
            aria-label={appModus ? `${activeModuleLabel} und diesen Bereich durchsuchen` : "RED OS durchsuchen"}
          >
            <span><Search size={15} /></span>
            {appModus ? `${immersionsDomainLabel(domain.id, domain.shortLabel)} durchsuchen` : t("shell.suche", "Search RED OS")}
            <kbd>Ctrl K</kbd>
          </button>
          {/* Topbar bleibt auf vier Aufgaben: Suche, Schnellerfassung, Hinweise, Profil.
            * Schnellerfassung und Hinweise hängen sich per Portal in ihre Slots
            * (shell/shellSlots.ts) — auf Mobile bleiben sie schwebend. */}
          <div className="red-topbar-actions">
            {appModus && <span className="red-local-status">{activeModuleLabel} aktiv</span>}
            <span className="red-topbar-slot" id={TOPBAR_SLOT_CAPTURE} />
            <span className="red-topbar-slot" id={TOPBAR_SLOT_NOTIFICATIONS} />
            {/* 500er #488: Fokus-Modus — Nav/Chrome ausblenden, nur der Inhalt */}
            <button className="red-fokus-knopf" onClick={() => setFokus(true)}
              aria-label="Fokus-Modus" title="Fokus-Modus: nur der Inhalt (Esc oder Klick beendet)"><Focus size={16} /></button>
            <button
              className="red-profile-header-button"
              onClick={() => {
                setSwitcherOpen(false);
                setProfileOpen((open) => !open);
              }}
              aria-haspopup="dialog"
              aria-expanded={profileOpen}
              aria-label="Profil und App-Wechsel öffnen"
              title="Profil und App-Wechsel"
            >
              <span className="red-profile-corner-avatar">{db.profil.emoji || initials}</span>
            </button>
          </div>
        </header>

        <div className="red-workspace" data-active-tab={activeTab} data-section-compact={sectionCompact ? "1" : "0"}>
          <div className="red-desktop-section-navigation">
            <RedDesktopDomainNavigation
              domain={activeKernelDomain}
              activeTab={activeTab}
              activeSectionId={activeSectionId}
              compact={sectionCompact}
              onNavigate={(tab) => oeffne(tab, activeKernelDomain.id)}
              onToggleCompact={() => {
                const next = { ...sektionZu, [activeKernelDomain.id]: !sectionCompact };
                setSektionZu(next);
                try { localStorage.setItem(SEKTION_KEY, JSON.stringify(next)); } catch { /* optional UI state */ }
              }}
            />
          </div>
          <Suspense fallback={null}>
            <RedMobileDomainNavigation
              domain={activeKernelDomain}
              activeTab={activeTab}
              activeSectionId={activeSectionId}
              onNavigate={(tab) => oeffne(tab, activeKernelDomain.id)}
            />
          </Suspense>

          <motion.main
            id="red-hauptinhalt" tabIndex={-1}
            className="red-main-content"
            data-active-tab={activeTab}
            key={`${activeSpace}-${activeTab}`}
            initial={reduceMotion || look.anim === "off" || !look.effekte.uebergang ? false : { opacity: 0, y: 10 }}
            animate={reduceMotion || look.anim === "off" || !look.effekte.uebergang ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* 🧭 Breadcrumb Domäne › Modul (500er #29) */}
            {(() => {
              return activeModule && activeModule.tab !== "dashboard" ? (
                <div className="red-shell-breadcrumb" aria-label="Pfad">
                  <RedDomainIcon domainId={domain.id} size={12} /> {immersionsDomainLabel(domain.id, domain.label)} <span aria-hidden="true">›</span> <RedModuleIcon tab={activeModule.tab} domainId={domain.id} size={12} /> {activeModuleLabel}
                </div>
              ) : null;
            })()}
            {children}
            <RedScrollTopButton />
          </motion.main>
        </div>
      </section>
      {/* 🎧 Globaler Mini-Player (Team Musik #1) — nur sichtbar, wenn ein Klang läuft */}
      <MiniPlayer />
      {/* 📟 FPS-Overlay (Team Control #92) — nur sichtbar, wenn im System-Panel aktiviert */}
      <Suspense fallback={null}><FpsOverlay /></Suspense>
      {/* 500er #488: Fokus-Modus verlassen */}
      {fokus && (
        <button className="red-fokus-verlassen" onClick={() => setFokus(false)}
          aria-label="Fokus-Modus verlassen" title="Fokus-Modus verlassen (Esc)"><Minimize2 size={14} /> Fokus aus</button>
      )}
      {look.nav === "grid" && (
        <>
          <button
            className="red-grid-knopf"
            aria-label="App-Grid öffnen"
            title="Alle Bereiche (App-Grid)"
            onClick={() => setGridOpen(true)}
          >
            <Grid3X3 size={20} />
          </button>
          {gridOpen && (
            <div className="red-appgrid" role="dialog" aria-label="RED OS App-Grid" onClick={() => setGridOpen(false)}>
              <button className="red-appgrid-zu" aria-label="App-Grid schließen" onClick={() => setGridOpen(false)}><X size={18} /></button>
              <div className="red-appgrid-titel">
                <strong>RED OS</strong>
                <small>Wähle einen Bereich</small>
              </div>
              <div className="red-appgrid-raster" onClick={(e) => e.stopPropagation()}>
                {productDomains.map((item) => (
                  <button
                    key={item.id}
                    className={`red-appgrid-kachel${activeKernelDomain.id === item.id ? " active" : ""}`}
                    style={{ "--space-accent": item.accent, "--welt-vorschau": weltVorschau(item.legacyDomainIds[0]) } as React.CSSProperties}
                    onClick={() => {
                      oeffne(item.legacyEntryTab as TabId, item.id);
                      setGridOpen(false);
                    }}
                  >
                    <span className="red-appgrid-ico"><RedDomainIcon domainId={item.id} size={24} /></span>
                    <strong>{item.shortLabel}</strong>
                    <small>{item.sections.length} Bereiche</small>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      {look.nav === "dock" && (
        <nav className="red-dock" aria-label="RED OS Dock">
          {productDomains.map((item) => (
            <button
              key={item.id}
              className={activeKernelDomain.id === item.id ? "active" : ""}
              style={{ "--space-accent": item.accent } as React.CSSProperties}
              aria-label={item.label}
              title={item.label}
              onClick={() => oeffne(item.legacyEntryTab as TabId, item.id)}
            >
              <span><RedDomainIcon domainId={item.id} size={20} /></span>
            </button>
          ))}
          <span className="red-dock-trenner" aria-hidden="true" />
          <button aria-label="Globale Suche öffnen" title="Suche (Strg/⌘ K)" onClick={() => setCommandOpen(true)}>
            <span><Search size={19} /></span>
          </button>
        </nav>
      )}
      <nav className="red-mobile-nav" aria-label="Mobile RED OS Navigation">
        {primaryMobileNavigation.map((item) => {
          const target = item.domainId ? domainRegistry[item.domainId] : undefined;
          const active = item.id === "more"
            ? moreOpen || !["home", "time", "knowledge", "health"].includes(activeKernelDomain.id)
            : activeKernelDomain.id === item.domainId;
          const anz = target?.legacyDomainIds.reduce((sum, legacyId) => sum + (badgeSummen[legacyId] ?? 0), 0) ?? 0;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={active ? "active" : ""}
              onClick={() => {
                if (item.id === "more") {
                  setMoreOpen(true);
                  return;
                }
                if (target) oeffne(target.legacyEntryTab as TabId, target.id);
              }}
              aria-current={active ? "page" : undefined}
              aria-label={anz > 0 ? `${item.label} — ${anz} fällig` : item.label}
              style={{ position: "relative", "--space-accent": target?.accent ?? "var(--red-brand)" } as React.CSSProperties}
            >
              <span><Icon size={20} strokeWidth={active ? 2.2 : 1.8} /></span>
              <small>{item.label}</small>
              {anz > 0 && (
                <span style={{ position: "absolute", top: 2, right: "50%", transform: "translateX(16px)", fontSize: 9.5, fontWeight: 700, padding: "0 5px", borderRadius: 999, background: "var(--accent-c, #e0404d)", color: "#0a0a0a" }}>{anz}</span>
              )}
            </button>
          );
        })}
      </nav>
      <Suspense fallback={null}>
        <RedNotificationCenter onNavigate={oeffne} />
        <RedQuickCapture onNavigate={oeffne} />
        <RedKernelStatusBanner onNavigate={oeffne} />
        <RedMoreLauncher
          open={moreOpen}
          onClose={() => setMoreOpen(false)}
          onNavigate={oeffne}
          onSearch={() => setCommandOpen(true)}
        />
      </Suspense>
      {/* Fester Profil-Anker: Profil, Einstellungen und Bereichswechsel. */}
      <AnimatePresence>
        {profileOpen && (
          <RedProfilePopover
            name={db.profil.name}
            emoji={db.profil.emoji}
            email={db.profil.email}
            role={db.profil.rolle || ""}
            activeDomainId={activeKernelDomain.id}
            activeDomainLabel={activeKernelDomain.label}
            appMode={appModus}
            onSwitchApp={() => {
              setProfileOpen(false);
              setSwitcherOpen(true);
            }}
            onClose={() => setProfileOpen(false)}
            onSave={(name, emoji, email, rolle) => update(saveProfil(name, emoji, email, rolle))}
            onTheme={() => update(toggleDark())}
            onSettings={() => waehleApp("settings")}
            onModules={() => waehleApp("module")}
            onVault={() => waehleApp("passwort")}
            reduceMotion={!!reduceMotion}
          />
        )}
      </AnimatePresence>
      {switcherOpen && (
        <RedAppSwitcher
          aktiv={aktiveApp}
          name={db.profil.name || "Profil"}
          onWaehle={waehleApp}
          onBack={() => {
            setSwitcherOpen(false);
            setProfileOpen(true);
          }}
          onClose={() => setSwitcherOpen(false)}
          reduceMotion={!!reduceMotion}
        />
      )}
      <Suspense fallback={null}>
        {commandOpen && (
          <RedOsCommandPalette
            open
            onClose={() => setCommandOpen(false)}
            onNavigate={oeffne}
            onSpaceChange={onSpaceChange}
            scopeDomainId={appModus ? domain.id : undefined}
            scopeDomainLabel={appModus ? immersionsDomainLabel(domain.id, domain.label) : undefined}
          />
        )}
      </Suspense>
      <RedShortcutsOverlay open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <RedUndoSnackbar />
    </div>
  );
}
