import type React from "react";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Focus, Grid3X3, Menu, Minimize2, PanelLeftClose, PanelLeftOpen, Search, X } from "lucide-react";
import { useDB } from "../hooks/useDB";
import { saveProfil, toggleDark } from "../apps/settings/einstellungen/services/EinstellungenService";
import type { SpaceId, TabId } from "./redOsSpaces";
import { SIGNATUR_ART } from "./redOsSpaces";
import { DOMAINS, domainHome, domainVonTab } from "../registry/navigationRegistry";
import { modulSichtbar } from "../apps/settings/module/services/ModulFlagService";
import { preloadTab } from "../registry/moduleRegistry";
import { immersionsTabLabel, immersionsDomainLabel } from "../settings/immersion";
import { leseFavoriten, ordneFavorit } from "../settings/favoriten";
import { wurdeBesucht } from "./zuletztTabs";
import { alleTabsMitMeta } from "../registry/navigationRegistry";
import { t } from "../settings/i18n";
import { RedOsCommandPalette } from "./RedOsCommandPalette";
import { AuroraBackground } from "../components/wow/AuroraBackground";
import { Gargantua } from "../components/wow/Gargantua";
import { ParallaxTiefe } from "../components/wow/ParallaxTiefe";
import { SpaceSignatur } from "../components/wow/SpaceSignatur";
import { SpaceHintergrund } from "../components/wow/SpaceHintergrund";
import { gargantuaAn, signaturAn, useRedLook } from "../settings/redLook";
import { spieleWechsel } from "../settings/redSound";
import { useSpaceMedien } from "../settings/spaceMedia";
import { MiniPlayer } from "../apps/home/music/components/MiniPlayer";
import { FpsOverlay } from "../apps/settings/system/FpsOverlay";
import { RedDomainIcon } from "../components/red-os/RedDomainIcon";
import { RedModuleIcon } from "../components/red-os/RedModuleIcon";
import { wendeDomaenenMix } from "../apps/settings/palette/PaletteService";
import "../components/red-os/RedOsShellV2.css";

type RedOsShellProps = {
  activeSpace: SpaceId;
  activeTab: TabId;
  onSpaceChange: (space: SpaceId) => void;
  onNavigate: (tab: TabId) => void;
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

export function RedOsShell({ activeSpace, activeTab, onSpaceChange, onNavigate, children }: RedOsShellProps) {
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem(COLLAPSE_KEY);
    return saved === null ? true : saved === "1";
  });
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  // 500er #24: Go-Shortcuts — „g" und dann d/l/f/h/k/b/s springt in den Bereich
  // (nur außerhalb von Eingabefeldern, ohne Modifier).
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
      }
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
    return () => { window.removeEventListener("red-module-flags", f); window.removeEventListener("red-immersion", f); window.removeEventListener("red-favoriten", f); };
  }, []);
  const [gridOpen, setGridOpen] = useState(false);
  // 📁 Einklappbare Modul-Sektion je Domäne (500er #30), Zustand gemerkt.
  const [sektionZu, setSektionZu] = useState<Record<string, boolean>>(() => leseSektionZu());
  // ⭐ Favoriten-Drag (500er #37).
  const [dragFav, setDragFav] = useState<TabId | null>(null);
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
  const reduceMotion = useReducedMotion();
  const look = useRedLook();
  const medien = useSpaceMedien();
  const medium = medien.get(activeSpace);
  // Öffnen eines Tabs; UI-Sound nur bei Domänen-Wechsel (Standard aus).
  const oeffne = (tab: TabId) => {
    if (domainVonTab(tab).id !== domain.id) spieleWechsel();
    onNavigate(tab);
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
        setCommandOpen((open) => !open);
      }
      if (event.key === "Escape") {
        setMobileOpen(false);
        setProfileOpen(false);
        setGridOpen(false);
        setFokus(false);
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
  }, []);

  const shellStyle = { "--active-accent": domain.accent } as React.CSSProperties;
  const initials = useMemo(() => (db.profil.name || "RED").slice(0, 2).toUpperCase(), [db.profil.name]);

  return (
    <div className={`red-os-shell wow-shell${collapsed ? " is-collapsed" : ""}`} style={shellStyle} data-fokus={fokus ? "1" : undefined} data-shell-version="2">
      {/* neu #37: Skip-Link — erstes fokussierbares Element für Tastatur-Nutzer */}
      <a href="#red-hauptinhalt" className="red-skip-link" data-e2e="skip-link">Zum Inhalt springen</a>
      <RedBoot anAus={!reduceMotion && look.anim !== "off"} name={db.profil.name}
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
        })()} />
      <ParallaxTiefe />
      {medium ? (
        <SpaceHintergrund medium={medium} bewegt={!reduceMotion && look.anim !== "off"} />
      ) : gargantuaAn(look) ? (
        <Gargantua bewegt={!reduceMotion && look.anim !== "off"} akzent={domain.accent} />
      ) : (
        <AuroraBackground accent={domain.accent} />
      )}
      <div className="red-background" aria-hidden="true" />
      {!reduceMotion && signaturAn(look, activeSpace) && SIGNATUR_ART[activeSpace] && (
        <SpaceSignatur art={SIGNATUR_ART[activeSpace]!} akzent={domain.accent} />
      )}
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

        <div id="red-space-navigation" className={`red-space-nav${mobileOpen ? " mobile-open" : ""}`}>
          {DOMAINS.map((item) => (
            <button
              key={item.id}
              className={`red-space-item${domain.id === item.id ? " active" : ""}`}
              style={{ "--space-accent": item.accent } as React.CSSProperties}
              aria-label={item.label}
              onClick={() => {
                oeffne(domainHome(item));
                setMobileOpen(false);
              }}
              title={item.label}
            >
              <span className="red-space-icon"><RedDomainIcon domainId={item.id} size={16} /></span>
              <span className="red-space-label">{immersionsDomainLabel(item.id, item.label)}</span>
            </button>
          ))}
        </div>

        <div className="red-sidebar-footer">
          <button className="red-profile-button" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}>
            <span className="red-avatar">{db.profil.emoji || initials}</span>
            <span>
              <strong>{db.profil.name || "Profil"}</strong>
              <small>{db.settings.workspace || "privat"}</small>
            </span>
          </button>
          <AnimatePresence>
            {profileOpen && (
              <ProfilePopover
                name={db.profil.name}
                emoji={db.profil.emoji}
                email={db.profil.email}
                rolle={db.profil.rolle || ""}
                onClose={() => setProfileOpen(false)}
                onSave={(name, emoji, email, rolle) => update(saveProfil(name, emoji, email, rolle))}
                onTheme={() => update(toggleDark())}
                onSettings={() => {
                  onNavigate("settings");
                  setProfileOpen(false);
                }}
                onVault={() => {
                  onNavigate("passwort");
                  setProfileOpen(false);
                }}
                reduceMotion={!!reduceMotion}
              />
            )}
          </AnimatePresence>
        </div>
      </aside>

      <section className="red-main-frame" data-active-tab={activeTab}>
        <header className="red-topbar">
          <div className="red-topbar-context">
            <span><RedDomainIcon domainId={domain.id} size={16} /></span>
            <div>
              <strong>{domain.label}</strong>
              <small>{domain.tone}</small>
            </div>
          </div>
          <button className="red-command-search" onClick={() => setCommandOpen(true)}>
            <span><Search size={15} /></span>
            {t("shell.suche", "Search RED OS")}
            <kbd>Ctrl K</kbd>
          </button>
          <div className="red-topbar-actions">
            <span className="red-local-status">Lokal bereit</span>
            {/* 500er #488: Fokus-Modus — Nav/Chrome ausblenden, nur der Inhalt */}
            <button className="red-fokus-knopf" onClick={() => setFokus(true)}
              aria-label="Fokus-Modus" title="Fokus-Modus: nur der Inhalt (Esc oder Klick beendet)"><Focus size={16} /></button>
          </div>
        </header>

        <div className="red-workspace" data-active-tab={activeTab}>
          <nav className="red-section-sidebar" aria-label={`${domain.label} Navigation`}>
            <button
              type="button"
              className="red-section-title red-section-toggle"
              aria-expanded={!sektionZu[domain.id]}
              title={sektionZu[domain.id] ? "Sektion ausklappen" : "Sektion einklappen"}
              onClick={() => {
                const neu = { ...sektionZu, [domain.id]: !sektionZu[domain.id] };
                setSektionZu(neu);
                try { localStorage.setItem(SEKTION_KEY, JSON.stringify(neu)); } catch { /* egal */ }
              }}
            >
              <span><RedDomainIcon domainId={domain.id} size={15} /></span>
              <strong>{domain.shortLabel}</strong>
              <span className="red-section-chevron" aria-hidden="true">{sektionZu[domain.id] ? "▸" : "▾"}</span>
            </button>
            {leseFavoriten().length > 0 && (
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", padding: "2px 4px 8px" }} aria-label="Favoriten">
                {leseFavoriten().map((tab) => {
                  const meta = alleTabsMitMeta()[tab];
                  return meta ? (
                    <button key={tab} title={`${meta.label} — zum Sortieren ziehen`} aria-label={meta.label} onClick={() => onNavigate(tab)}
                      draggable
                      onDragStart={() => setDragFav(tab)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragFav && dragFav !== tab) ordneFavorit(dragFav, tab);
                        setDragFav(null);
                      }}
                      onDragEnd={() => setDragFav(null)}
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "3px 7px", cursor: "pointer", fontSize: 13, color: "inherit", opacity: dragFav === tab ? 0.4 : 1 }}>
                      <RedModuleIcon tab={tab} domainId={domainVonTab(tab).id} size={14} />
                    </button>
                  ) : null;
                })}
              </div>
            )}
            {!sektionZu[domain.id] && domain.module.filter((item) => modulSichtbar(item.tab) && !item.versteckt).map((item) => {
              const anz = item.badge?.(db) ?? 0; // LX-016: Fällig-Zähler
              const neuHier = item.tab !== activeTab && !wurdeBesucht(item.tab); // 500er #33
              return (
                <button
                  key={item.tab}
                  className={`red-section-item${item.tab === activeTab ? " active" : ""}`}
                  aria-current={item.tab === activeTab ? "page" : undefined}
                  onClick={() => onNavigate(item.tab)}
                  onMouseEnter={() => preloadTab(item.tab)}
                  onFocus={() => preloadTab(item.tab)}
                  title={anz > 0 ? `${item.label} — ${anz} fällig` : neuHier ? `${item.label} — noch nie geöffnet` : item.label}
                >
                  <span><RedModuleIcon tab={item.tab} domainId={domain.id} size={15} /></span>
                  <strong>{immersionsTabLabel(item.tab, item.label)}</strong>
                  {anz > 0 ? (
                    <span data-e2e="nav-badge" style={{ marginLeft: "auto", fontSize: 10.5, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: "rgba(201,167,106,0.22)", color: "#e2c892" }}>{anz}</span>
                  ) : neuHier ? (
                    <span className="red-neu-punkt" data-e2e="neu-punkt" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </nav>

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
              const modul = domain.module.find((m) => m.tab === activeTab);
              return modul && modul.tab !== "dashboard" ? (
                <div className="red-shell-breadcrumb" aria-label="Pfad">
                  <RedDomainIcon domainId={domain.id} size={12} /> {domain.label} <span aria-hidden="true">›</span> <RedModuleIcon tab={modul.tab} domainId={domain.id} size={12} /> {immersionsTabLabel(modul.tab, modul.label)}
                </div>
              ) : null;
            })()}
            {children}
            <NachObenKnopf />
          </motion.main>
        </div>
      </section>
      {/* 🎧 Globaler Mini-Player (Team Musik #1) — nur sichtbar, wenn ein Klang läuft */}
      <MiniPlayer />
      {/* 📟 FPS-Overlay (Team Control #92) — nur sichtbar, wenn im System-Panel aktiviert */}
      <FpsOverlay />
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
                {DOMAINS.map((item) => (
                  <button
                    key={item.id}
                    className={`red-appgrid-kachel${domain.id === item.id ? " active" : ""}`}
                    style={{ "--space-accent": item.accent } as React.CSSProperties}
                    onClick={() => {
                      oeffne(domainHome(item));
                      setGridOpen(false);
                    }}
                  >
                    <span className="red-appgrid-ico"><RedDomainIcon domainId={item.id} size={24} /></span>
                    <strong>{item.shortLabel}</strong>
                    <small>{item.tone}</small>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      {look.nav === "dock" && (
        <nav className="red-dock" aria-label="RED OS Dock">
          {DOMAINS.map((item) => (
            <button
              key={item.id}
              className={domain.id === item.id ? "active" : ""}
              style={{ "--space-accent": item.accent } as React.CSSProperties}
              aria-label={item.label}
              title={item.label}
              onClick={() => oeffne(domainHome(item))}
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
        {DOMAINS.filter((item) => ["home", "calendar", "learning", "brain", "finance", "health", "ai"].includes(item.id)).map((item) => {
          const anz = item.module.reduce((s, m) => s + (m.badge?.(db) ?? 0), 0); // LX-016 (mobil: Summe der Domäne)
          return (
            <button
              key={item.id}
              className={domain.id === item.id ? "active" : ""}
              onClick={() => oeffne(domainHome(item))}
              aria-label={anz > 0 ? `${item.label} — ${anz} fällig` : item.label}
              style={{ position: "relative" }}
            >
              <span><RedDomainIcon domainId={item.id} size={18} /></span>
              <small>{item.shortLabel}</small>
              {anz > 0 && (
                <span style={{ position: "absolute", top: 2, right: "50%", transform: "translateX(16px)", fontSize: 9.5, fontWeight: 700, padding: "0 5px", borderRadius: 999, background: "#c9a76a", color: "#0a0a0a" }}>{anz}</span>
              )}
            </button>
          );
        })}
      </nav>
      <RedOsCommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onNavigate={onNavigate}
        onSpaceChange={onSpaceChange}
      />
    </div>
  );
}

/* 🔴 RED-OS-Boot — kurzer System-Start beim ersten Laden der Session:
 * Logo, Ring, „RED OS wird gestartet". Klick überspringt; bei
 * „Animation aus" oder reduced-motion erscheint er gar nicht.
 * Merker in sessionStorage → nur einmal pro Sitzung, nie beim
 * Navigieren. Reines CSS (red-boot-* in index.css). */
function RedBoot({ anAus, name, teaser }: { anAus: boolean; name?: string; teaser?: string }) {
  const [sichtbar, setSichtbar] = useState(
    () => anAus && sessionStorage.getItem("redOs.booted") !== "1",
  );

  useEffect(() => {
    if (!sichtbar) return;
    sessionStorage.setItem("redOs.booted", "1");
    const t = setTimeout(() => setSichtbar(false), 1900);
    return () => clearTimeout(t);
  }, [sichtbar]);

  if (!sichtbar) return null;
  return (
    <div
      className="red-boot"
      onClick={() => setSichtbar(false)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") setSichtbar(false);
      }}
      role="button"
      tabIndex={0}
      aria-label="Startanimation überspringen"
    >
      <span className="red-boot-kicker">PERSONAL INTELLIGENCE SYSTEM</span>
      <div className="red-boot-kern">
        <span className="red-boot-ring" aria-hidden="true" />
        <span className="red-boot-logo">RED</span>
      </div>
      <strong>RED OS</strong>
      {/* 500er #485: persönlicher Boot — Begrüßung nach Tageszeit + Tagesziel-Teaser */}
      <small data-e2e="boot-gruss">
        {(() => {
          const h = new Date().getHours();
          const gruss = h < 5 ? "Gute Nacht" : h < 11 ? "Guten Morgen" : h < 18 ? "Hallo" : "Guten Abend";
          return name && name !== "Ich" ? `${gruss}, ${name}!` : `${gruss}!`;
        })()}
        {teaser ? <><br />{teaser}</> : <><br />Dein persönliches Betriebssystem startet …</>}
      </small>
      <span className="red-boot-progress" aria-hidden="true"><i /></span>
      <span className="red-boot-meta">LOCAL-FIRST / CORE 01</span>
    </div>
  );
}

function ProfilePopover({
  name,
  emoji,
  email,
  rolle,
  onSave,
  onTheme,
  onSettings,
  onVault,
  onClose,
  reduceMotion,
}: {
  name: string;
  emoji: string;
  email: string;
  rolle: string;
  onSave: (name: string, emoji: string, email: string, rolle: string) => void;
  onTheme: () => void;
  onSettings: () => void;
  onVault: () => void;
  onClose: () => void;
  reduceMotion: boolean;
}) {
  const [draftName, setDraftName] = useState(name || "");
  const [draftEmoji, setDraftEmoji] = useState(emoji || "🙂");
  const [draftEmail, setDraftEmail] = useState(email || "");
  const [role, setRole] = useState(rolle);

  return (
    <motion.div
      className="red-profile-popover"
      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.18 }}
    >
      <div className="red-profile-head">
        <span>{draftEmoji}</span>
        <div>
          <strong>Profil</strong>
          <small>Direkt bearbeiten</small>
        </div>
        <button onClick={onClose} aria-label="Profil schließen"><X size={16} /></button>
      </div>
      <label>
        Profilbild / Emoji
        <input value={draftEmoji} maxLength={4} onChange={(event) => setDraftEmoji(event.target.value)} />
      </label>
      <label>
        Name
        <input value={draftName} autoComplete="name" onChange={(event) => setDraftName(event.target.value)} />
      </label>
      <label>
        Rolle / Ziel
        <input value={role} onChange={(event) => setRole(event.target.value)} />
      </label>
      <label>
        E-Mail
        <input type="email" value={draftEmail} autoComplete="email" onChange={(event) => setDraftEmail(event.target.value)} />
      </label>
      <div className="red-profile-actions">
        <button onClick={() => onSave(draftName, draftEmoji, draftEmail, role)}>Speichern</button>
        <button onClick={onTheme}>Theme wechseln</button>
        <button onClick={onSettings}>Settings</button>
        <button onClick={onVault}>Tresor</button>
      </div>
    </motion.div>
  );
}

/* ⬆️ „Nach oben"-Knopf (500er #46) — erscheint ab ~2 Bildschirmhöhen Scroll. */
function NachObenKnopf() {
  const [sichtbar, setSichtbar] = useState(false);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    const onScroll = () => setSichtbar(window.scrollY > window.innerHeight * 2);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!sichtbar) return null;
  return (
    <button
      aria-label="Nach oben"
      title="Nach oben"
      onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })}
      style={{
        position: "fixed", right: 18, bottom: 84, zIndex: 40,
        width: 40, height: 40, borderRadius: 999, cursor: "pointer",
        background: "rgba(20,22,30,0.85)", border: "1px solid rgba(255,255,255,0.18)",
        color: "inherit", fontSize: 17, backdropFilter: "blur(6px)",
      }}
    >↑</button>
  );
}
