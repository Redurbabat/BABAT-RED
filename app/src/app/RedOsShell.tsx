import type React from "react";
import { lazy, Suspense, useEffect, useMemo, useState, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { Focus, Grid3X3, Menu, Minimize2, PanelLeftClose, PanelLeftOpen, Search, Sparkles, X } from "lucide-react";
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
import { AtmosphaereHintergrund } from "../components/wow/AtmosphaereHintergrund";
import { DomainAtmosphaere } from "../components/wow/DomainAtmosphaere";
import { AuroraBackground } from "../components/wow/AuroraBackground";
import { ParallaxTiefe } from "../components/wow/ParallaxTiefe";
import { SpaceHintergrund } from "../components/wow/SpaceHintergrund";
import { QUIET_AREAS, areaForTab, wegBeschriftung } from "./shell/quietAreas";
import { BRAND_SLOT_NOTIFICATIONS, JARVIS_EVENT, TOPBAR_SLOT_CAPTURE, TOPBAR_SLOT_NOTIFICATIONS, openJarvis } from "./shell/shellSlots";
import { useVisualIntensity } from "../settings/visualIntensity";
import { wendeDomaenenMix } from "../apps/settings/palette/PaletteService";
import {
  domainForLegacyDomain,
  domainRegistry,
  type DomainId,
  type LegacyDomainId,
} from "../kernel/registry/domainRegistry";
import "../components/red-os/RedOsShellV2.css";
import "../components/red-os/RedOsShellMobile.css";
import "../components/red-os/RedLivingGraphite.css";
import "./shell/red-shell-2031.css";
import "./shell/red-design-system.css";
import "../components/standard/RedMotion.css";

/* 📚 „Mehr" öffnet die App-Bibliothek: Kategorien, Suche über alle Funktionen
 * und Favoriten. Der frühere RedMoreLauncher bleibt als Datei erhalten. */
const RedAppBibliothek = lazy(() => import("./shell/RedAppBibliothek").then((module) => ({ default: module.RedAppBibliothek })));
/* ◉ JARVIS: ein Layer über allem, kein eigener Bereich. Lazy, damit der
 * Boot-Pfad nicht wächst — geöffnet wird er ohnehin erst auf Wunsch. */
const RedJarvisPanel = lazy(() => import("./shell/RedJarvisPanel").then((module) => ({ default: module.RedJarvisPanel })));
const RedOsCommandPalette = lazy(() => import("./RedOsCommandPalette").then((module) => ({ default: module.RedOsCommandPalette })));
const RedQuickCapture = lazy(() => import("./shell/RedQuickCapture").then((module) => ({ default: module.RedQuickCapture })));
const RedKernelStatusBanner = lazy(() => import("./shell/RedKernelStatusBanner").then((module) => ({ default: module.RedKernelStatusBanner })));
const RedNotificationCenter = lazy(() => import("./shell/RedNotificationCenter").then((module) => ({ default: module.RedNotificationCenter })));
const RedMobileDomainNavigation = lazy(() => import("./shell/RedMobileDomainNavigation").then((module) => ({ default: module.RedMobileDomainNavigation })));
const RedBoot = lazy(() => import("../components/red-os/RedBoot").then((module) => ({ default: module.RedBoot })));
/* 🎚️ Nur die SCHWEREN Ambient-Ebenen sind lazy: Gargantua und die
 * Space-Signatur sind Canvas-Szenen und laufen nur in „cinematic".
 *
 * Die leichten CSS-Ebenen (Bereichs-Atmosphäre & Co.) bleiben statisch.
 * Gemessen: werden sie lazy geladen, suspendiert die Shell im Standardpfad,
 * rendert erneut — und der 3D-Bereichsstart baut seinen WebGL-Kontext jedes
 * Mal neu auf (12 Kontexte statt 1, rund +800 ms Total Blocking Time). */
const Gargantua = lazy(() => import("../components/wow/Gargantua").then((module) => ({ default: module.Gargantua })));
const SpaceSignatur = lazy(() => import("../components/wow/SpaceSignatur").then((module) => ({ default: module.SpaceSignatur })));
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

/* Die Marken-Zeile steht an zwei Stellen: im Band (Desktop) und in der
 * Leiste (Mobile). Sie ist EINE Komponente — welche Fassung sichtbar ist,
 * entscheidet die Breite im Stilblatt. */
function RedMarke({ variante, mobileOpen, onMobile, collapsed, onCollapse, profileOpen, onProfile, onSuche, avatar }: {
  variante: "topbar" | "mobil";
  mobileOpen: boolean;
  onMobile: () => void;
  collapsed: boolean;
  onCollapse: () => void;
  profileOpen: boolean;
  onProfile: () => void;
  onSuche: () => void;
  avatar: string;
}) {
  return (
    <div className="red-brand" data-brand={variante}>
      <button
        className="red-mobile-trigger"
        onClick={onMobile}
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
      {variante === "mobil" && (
        <>
          <button className="red-brand-search" onClick={onSuche} aria-label="Globale Suche öffnen" title="Suche (Strg/⌘ K)">
            <Search size={16} />
          </button>
          {/* Mobile: Hinweise sitzen in der Brand-Zeile (Slot), nicht darüber. */}
          <button className="red-brand-search" onClick={() => openJarvis()} aria-label="JARVIS öffnen" aria-haspopup="dialog" title="JARVIS und Geräte">
            <Sparkles size={16} aria-hidden="true" />
          </button>
          <span className="red-brand-slot" id={BRAND_SLOT_NOTIFICATIONS} />
          <button
            className="red-mobile-profile-button"
            onClick={onProfile}
            aria-haspopup="dialog"
            aria-expanded={profileOpen}
            aria-label="Profil und App-Wechsel öffnen"
            title="Profil und App-Wechsel"
          >
            <span>{avatar}</span>
          </button>
        </>
      )}
      <button
        className="red-collapse"
        onClick={onCollapse}
        aria-label={collapsed ? "Sidebar ausklappen" : "Sidebar einklappen"}
        aria-expanded={!collapsed}
        title={collapsed ? "Sidebar ausklappen" : "Sidebar einklappen"}
      >
        {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
      </button>
    </div>
  );
}

export function RedOsShell({ activeSpace, activeTab, activeDomainId, activeSectionId, onSpaceChange, onNavigate, children }: RedOsShellProps) {
  /* 🤫 Quiet Shell: Die Leiste ist jetzt OFFEN voreingestellt. Zusammengeklappt
   * war sie, als hier elf Bereiche in fünf Gruppen standen — sechzehn Zeilen.
   * Fünf Wege dürfen lesbar dastehen. Eine gespeicherte Wahl gilt weiter. */
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem(COLLAPSE_KEY);
    return saved === null ? false : saved === "1";
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [jarvisOpen, setJarvisOpen] = useState(false);
  const [jarvisText, setJarvisText] = useState("");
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

  /* ◉ Signal aus dem Inhalt: die Startseite bietet eine JARVIS-Zeile an,
   * ohne das Panel zu kennen (gleiches Muster wie die Schnellerfassung). */
  useEffect(() => {
    const onJarvis = (event: Event) => {
      setJarvisText(typeof (event as CustomEvent<string | undefined>).detail === "string"
        ? (event as CustomEvent<string>).detail : "");
      setJarvisOpen(true);
    };
    window.addEventListener(JARVIS_EVENT, onJarvis);
    return () => window.removeEventListener(JARVIS_EVENT, onJarvis);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        // Im Einzel-App-Modus wird die Palette auf die aktive Domaene begrenzt.
        // Der Wechsel in andere Bereiche bleibt exklusiv im Profil.
        setCommandOpen((open) => !open);
      }
      /* ◉ Strg/⌘ + J öffnet JARVIS von überall (Master-Auftrag §11). */
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "j") {
        event.preventDefault();
        setJarvisText("");
        setJarvisOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
        setSwitcherOpen(false);
        setGridOpen(false);
        setFokus(false);
        setShortcutsOpen(false);
        setMoreOpen(false);
        setJarvisOpen(false);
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
  /* 🤫 Quiet Shell: welcher der fünf Wege ist gerade offen?
   * Erst über die sichtbaren Einträge, dann über den gewachsenen Bereich. */
  const aktiverWeg = areaForTab(activeTab, domain.id);
  /* In „Mehr" wohnt keine eigene Ebene: „Mehr" ist die Bibliothek. Ist eine App
   * von dort geöffnet, zeigt die zweite Ebene IHRE Abschnitte und der Pfad IHREN
   * Namen — genau die schrittweise Offenlegung aus dem Auftrag (§9). */
  const wegFuerZweiteEbene = aktiverWeg.entryTab === null ? undefined : aktiverWeg;
  const pfadWurzel = aktiverWeg.entryTab === null
    ? { label: activeKernelDomain.label, icon: activeKernelDomain.id as string }
    : { label: aktiverWeg.label, icon: aktiverWeg.iconDomainId };

  /* Zweite Pfadstufe: null, sobald sie nur den Bereichsnamen wiederholt.
   * Vergleich ohne Gross-/Kleinschreibung, damit auch "FINANZEN" greift. */
  const pfadStufe = (() => {
    const label = activeKernelSection?.label ?? activeModuleLabel;
    if (!label) return null;
    const gleichWieWeg = label.trim().toLowerCase() === pfadWurzel.label.trim().toLowerCase();
    const gleichWieDomaene = label.trim().toLowerCase() === activeKernelDomain.label.trim().toLowerCase();
    return gleichWieWeg || gleichWieDomaene ? null : label;
  })();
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
      <header className="red-topbar">
        <RedMarke
          variante="topbar"
          mobileOpen={mobileOpen}
          onMobile={() => setMobileOpen((open) => !open)}
          collapsed={collapsed}
          onCollapse={() => setCollapsed((value) => !value)}
          profileOpen={profileOpen}
          onProfile={() => { setSwitcherOpen(false); setProfileOpen((open) => !open); }}
          onSuche={() => setCommandOpen(true)}
          avatar={db.profil.emoji || initials}
        />
        <button
          className="red-command-search"
          onClick={() => setCommandOpen(true)}
          aria-label={appModus ? `${activeModuleLabel} und diesen Bereich durchsuchen` : "RED OS durchsuchen"}
        >
          <span><Search size={15} /></span>
          {appModus ? `${immersionsDomainLabel(domain.id, domain.shortLabel)} durchsuchen` : t("shell.suche", "RED durchsuchen")}
          <kbd>Ctrl K</kbd>
        </button>
        {/* Topbar bleibt auf vier Aufgaben: Suche, Schnellerfassung, Hinweise, Profil.
          * Schnellerfassung und Hinweise hängen sich per Portal in ihre Slots
          * (shell/shellSlots.ts) — auf Mobile bleiben sie schwebend. */}
        <div className="red-topbar-actions">
          {appModus && <span className="red-local-status">{activeModuleLabel} aktiv</span>}
          <span className="red-topbar-slot" id={TOPBAR_SLOT_CAPTURE} />
          <span className="red-topbar-slot" id={TOPBAR_SLOT_NOTIFICATIONS} />
          {/* ◉ JARVIS: der fünfte Platz im Band. Er ist kein Modul, sondern der
            * Zugang zu allem — deshalb steht er sichtbar und nicht in einem Menü. */}
          <button
            className="red-jarvis-knopf"
            onClick={() => { setJarvisText(""); setJarvisOpen(true); }}
            aria-haspopup="dialog"
            aria-expanded={jarvisOpen}
            aria-label="JARVIS öffnen"
            title="JARVIS (Strg/⌘ J)"
          >
            <Sparkles size={15} aria-hidden="true" /> <span>JARVIS</span>
          </button>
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

      <aside className="red-sidebar" aria-label="RED OS Spaces">
        <RedMarke
          variante="mobil"
          mobileOpen={mobileOpen}
          onMobile={() => setMobileOpen((open) => !open)}
          collapsed={collapsed}
          onCollapse={() => setCollapsed((value) => !value)}
          profileOpen={profileOpen}
          onProfile={() => { setSwitcherOpen(false); setProfileOpen((open) => !open); }}
          onSuche={() => setCommandOpen(true)}
          avatar={db.profil.emoji || initials}
        />

        {/* 🤫 RED Quiet Shell: FÜNF permanente Wege (shell/quietAreas.ts).
          * Vorher standen hier elf Bereiche in fünf Gruppen — sechzehn Zeilen,
          * bevor überhaupt Inhalt kam. Jetzt sind es fünf. Es verschwindet
          * nichts: jeder der zwölf gewachsenen Bereiche wohnt in genau einem
          * Weg, „Mehr" öffnet die App-Bibliothek, und jeder alte Deep-Link
          * führt weiterhin genau dorthin, wo er vorher hinführte. */}
        <div id="red-space-navigation" className={`red-space-nav red-quiet-nav${mobileOpen ? " mobile-open" : ""}`}>
          {QUIET_AREAS.map((weg) => {
            const aktiv = aktiverWeg.id === weg.id;
            return (
              <button
                key={weg.id}
                className={`red-space-item${aktiv ? " active" : ""}`}
                aria-label={wegBeschriftung(weg)}
                aria-current={aktiv ? "page" : undefined}
                onClick={() => {
                  if (weg.entryTab === null) { setMoreOpen(true); setMobileOpen(false); return; }
                  oeffne(weg.entryTab, undefined);
                  setMobileOpen(false);
                }}
                title={weg.hinweis}
              >
                <span className="red-space-icon"><RedDomainIcon domainId={weg.iconDomainId} size={16} /></span>
                <span className="red-space-label">{weg.label}</span>
              </button>
            );
          })}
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
        <div className="red-workspace" data-active-tab={activeTab} data-section-compact={sectionCompact ? "1" : "0"}>
          <div className="red-desktop-section-navigation">
            <RedDesktopDomainNavigation
              domain={activeKernelDomain}
              weg={wegFuerZweiteEbene}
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
              weg={wegFuerZweiteEbene}
              activeTab={activeTab}
              activeSectionId={activeSectionId}
              onNavigate={(tab) => oeffne(tab, activeKernelDomain.id)}
            />
          </Suspense>

          {/* Pfadzeile und Inhalt bilden EINE Spalte rechts der Bereichsnavigation —
            * sonst landet die Zeile in der nächsten Rasterzelle des Arbeitsbereichs. */}
          <div className="red-inhalt-spalte">
          <div className="red-pfadzeile">
            {/* Pfeile als Zeichen statt als Icon-Modul: gleiche Funktion und
              * Beschriftung, aber kein zusätzliches Bündel im Boot-Chunk. */}
            <button type="button" onClick={() => history.back()} aria-label="Zurück" title="Zurück (Alt+←)">
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" onClick={() => history.forward()} aria-label="Vorwärts" title="Vorwärts (Alt+→)">
              <span aria-hidden="true">→</span>
            </button>
            {/* Erste Stufe ist der WEG, nicht die technische Domäne — sonst
              * stünde über „Lernen" plötzlich „Wissen". */}
            <nav className="red-pfad" aria-label="Pfad">
              <RedDomainIcon domainId={pfadWurzel.icon} size={13} />
              <span>{pfadWurzel.label}</span>
              {/* Die zweite Stufe erscheint NUR, wenn sie etwas Neues sagt:
                * gleicher Text wie der Bereich ("Finanzen \u203a Finanzen") ist
                * keine Ordnung, sondern Rauschen. */}
              {activeModule && activeModule.tab !== domain.module[0]?.tab
                && pfadStufe !== null && (
                <>
                  <i aria-hidden="true">›</i>
                  <RedModuleIcon tab={activeModule.tab} domainId={domain.id} size={13} />
                  <strong>{pfadStufe}</strong>
                </>
              )}
            </nav>
          </div>

          <motion.main
            id="red-hauptinhalt" tabIndex={-1}
            className="red-main-content"
            data-active-tab={activeTab}
            key={`${activeSpace}-${activeTab}`}
            initial={reduceMotion || look.anim === "off" || !look.effekte.uebergang ? false : { opacity: 0, y: 10 }}
            animate={reduceMotion || look.anim === "off" || !look.effekte.uebergang ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
            <RedScrollTopButton />
          </motion.main>
          </div>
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
      {/* 🤫 Unten dieselben fünf Wege wie in der Seitenleiste — ein Kopf, eine
        * Ordnung. Aussehen, Masse und Bewegung dieser Leiste bleiben exakt wie
        * sie waren; hier ändern sich nur die Ziele. */}
      <nav className="red-mobile-nav" aria-label="Mobile RED OS Navigation">
        {QUIET_AREAS.map((weg) => {
          const active = weg.entryTab === null ? moreOpen : !moreOpen && aktiverWeg.id === weg.id;
          /* Kein Zähler auf „Mehr": eine Bibliothek hat nichts Fälliges.
           * Eine Zahl dort wäre ein Alarm ohne Handlung. */
          const anz = weg.entryTab === null
            ? 0
            : weg.legacyDomainIds.reduce((sum, legacyId) => sum + (badgeSummen[legacyId] ?? 0), 0);
          return (
            <button
              key={weg.id}
              className={active ? "active" : ""}
              onClick={() => {
                if (weg.entryTab === null) { setMoreOpen(true); return; }
                oeffne(weg.entryTab);
              }}
              aria-current={active ? "page" : undefined}
              aria-label={anz > 0 ? `${weg.label} — ${anz} fällig` : wegBeschriftung(weg)}
              style={{ position: "relative", "--space-accent": weg.accent } as React.CSSProperties}
            >
              <span><RedDomainIcon domainId={weg.iconDomainId} size={20} /></span>
              <small>{weg.label}</small>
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
        <RedJarvisPanel open={jarvisOpen} start={jarvisText} onClose={() => setJarvisOpen(false)} onNavigate={oeffne} />
        <RedAppBibliothek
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
