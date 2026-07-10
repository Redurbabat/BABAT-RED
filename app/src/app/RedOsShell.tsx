import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useDB } from "../hooks/useDB";
import { saveProfil, toggleDark } from "../apps/settings/einstellungen/services/EinstellungenService";
import type { SpaceId, TabId } from "./redOsSpaces";
import { getSpace, SIGNATUR_ART } from "./redOsSpaces";
import { DOMAINS, domainHome, domainVonTab } from "../registry/navigationRegistry";
import { modulSichtbar } from "../apps/settings/module/services/ModulFlagService";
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

type RedOsShellProps = {
  activeSpace: SpaceId;
  activeTab: TabId;
  onSpaceChange: (space: SpaceId) => void;
  onNavigate: (tab: TabId) => void;
  children: React.ReactNode;
};

const COLLAPSE_KEY = "redOs.sidebarCollapsed";
const SEKTION_KEY = "redOs.sektionZu";

/* ⌨️ Go-Shortcuts (500er #24): „g" + Buchstabe springt in den Bereich. */
const GO_ZIELE: Record<string, TabId> = {
  d: "dashboard", l: "lexis", w: "wissen", f: "finanzen", k: "kalender",
  r: "recall", g: "gewohnheiten", h: "gesundheit", u: "wissensgraph", s: "einstellungen",
};

function tipptGerade(ziel: EventTarget | null): boolean {
  const el = ziel as HTMLElement | null;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
}

function leseSektionZu(): Record<string, boolean> {
  try {
    const roh = JSON.parse(localStorage.getItem(SEKTION_KEY) ?? "{}");
    return roh && typeof roh === "object" ? roh : {};
  } catch {
    return {};
  }
}

export function RedOsShell({ activeSpace, activeTab, onSpaceChange, onNavigate, children }: RedOsShellProps) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === "1");
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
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
  const [db, update] = useDB();
  // 🧭 11 Haupt-Domänen (navigationRegistry) statt ~59 Top-Level-Spaces.
  const domain = domainVonTab(activeTab);
  const space = getSpace(activeSpace); // Visuals: Akzent/Signatur/Hintergrund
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

  // Navigations-Ref, damit der [](-)Keydown-Effekt nie stale wird.
  const navRef = useRef(onNavigate);
  navRef.current = onNavigate;
  // ⌨️ „g"-Präfix für Go-Shortcuts (500er #24), 1,5 s Fenster.
  const goPraefix = useRef<number | null>(null);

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
      }
      // ⏪ Tab-Verlauf (500er #36): der Hash-Router schreibt History-Einträge —
      // Alt+←/→ läuft deshalb einfach über die Browser-History.
      if (event.altKey && !event.ctrlKey && !event.metaKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        if (event.key === "ArrowLeft") history.back();
        else history.forward();
        return;
      }
      // ⌨️ Go-Shortcuts (500er #24): g+d = Dashboard, g+l = Lexis …
      if (event.ctrlKey || event.metaKey || event.altKey || tipptGerade(event.target)) return;
      const taste = event.key.toLowerCase();
      if (goPraefix.current !== null) {
        window.clearTimeout(goPraefix.current);
        goPraefix.current = null;
        const ziel = GO_ZIELE[taste];
        if (ziel) {
          event.preventDefault();
          navRef.current(ziel);
          return;
        }
      }
      if (taste === "g") {
        goPraefix.current = window.setTimeout(() => { goPraefix.current = null; }, 1500);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const shellStyle = { "--active-accent": space.accent } as React.CSSProperties;
  const initials = useMemo(() => (db.profil.name || "RED").slice(0, 2).toUpperCase(), [db.profil.name]);

  return (
    <div className={`red-os-shell wow-shell${collapsed ? " is-collapsed" : ""}`} style={shellStyle}>
      <RedBoot anAus={!reduceMotion && look.anim !== "off"} />
      <ParallaxTiefe />
      {medium ? (
        <SpaceHintergrund medium={medium} bewegt={!reduceMotion && look.anim !== "off"} />
      ) : gargantuaAn(look) ? (
        <Gargantua bewegt={!reduceMotion && look.anim !== "off"} akzent={space.accent} />
      ) : (
        <AuroraBackground accent={space.accent} />
      )}
      <div className="red-background" aria-hidden="true" />
      {!reduceMotion && signaturAn(look, activeSpace) && SIGNATUR_ART[activeSpace] && (
        <SpaceSignatur art={SIGNATUR_ART[activeSpace]!} akzent={space.accent} />
      )}
      <aside className="red-sidebar" aria-label="RED OS Spaces">
        <div className="red-brand">
          <button className="red-mobile-trigger" onClick={() => setMobileOpen((open) => !open)} aria-label="Navigation öffnen">
            ☰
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
            style={{ fontSize: 16, padding: "4px 8px", marginLeft: "auto" }}
          >
            🔍
          </button>
          <button className="red-collapse" onClick={() => setCollapsed((value) => !value)} aria-label="Sidebar einklappen">
            {collapsed ? ">" : "<"}
          </button>
        </div>

        <div className={`red-space-nav${mobileOpen ? " mobile-open" : ""}`}>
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
              <span className="red-space-icon">{item.icon}</span>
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

      <section className="red-main-frame">
        <header className="red-topbar">
          <div>
            <span>{domain.tone}</span>
            <strong>{domain.label}</strong>
          </div>
          <button className="red-command-search" onClick={() => setCommandOpen(true)}>
            <span>⌘</span>
            {t("shell.suche", "Search RED OS")}
            <kbd>Ctrl K</kbd>
          </button>
        </header>

        <div className="red-workspace">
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
              <span>{domain.icon}</span>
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
                      {meta.icon}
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
                  title={anz > 0 ? `${item.label} — ${anz} fällig` : neuHier ? `${item.label} — noch nie geöffnet` : item.label}
                >
                  <span>{item.icon}</span>
                  <strong>{immersionsTabLabel(item.tab, item.label)}</strong>
                  {anz > 0 ? (
                    <span data-e2e="nav-badge" style={{ marginLeft: "auto", fontSize: 10.5, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: "rgba(244,114,182,0.25)", color: "#f9a8d4" }}>{anz}</span>
                  ) : neuHier ? (
                    <span className="red-neu-punkt" data-e2e="neu-punkt" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </nav>

          <motion.main
            className="red-main-content"
            key={`${activeSpace}-${activeTab}`}
            initial={reduceMotion || look.anim === "off" || !look.effekte.uebergang ? false : { opacity: 0, y: 10 }}
            animate={reduceMotion || look.anim === "off" || !look.effekte.uebergang ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* 🧭 Breadcrumb Domäne › Modul (500er #29) */}
            {(() => {
              const modul = domain.module.find((m) => m.tab === activeTab);
              return modul && modul.tab !== "dashboard" ? (
                <div style={{ fontSize: 11.5, opacity: 0.55, padding: "2px 2px 8px" }} aria-label="Pfad">
                  {domain.icon} {domain.label} <span aria-hidden="true">›</span> {modul.icon} {immersionsTabLabel(modul.tab, modul.label)}
                </div>
              ) : null;
            })()}
            {children}
            <NachObenKnopf />
          </motion.main>
        </div>
      </section>
      {look.nav === "grid" && (
        <>
          <button
            className="red-grid-knopf"
            aria-label="App-Grid öffnen"
            title="Alle Bereiche (App-Grid)"
            onClick={() => setGridOpen(true)}
          >
            ⊞
          </button>
          {gridOpen && (
            <div className="red-appgrid" role="dialog" aria-label="RED OS App-Grid" onClick={() => setGridOpen(false)}>
              <button className="red-appgrid-zu" aria-label="App-Grid schließen" onClick={() => setGridOpen(false)}>✕</button>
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
                    <span className="red-appgrid-ico">{item.icon}</span>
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
              <span>{item.icon}</span>
            </button>
          ))}
          <span className="red-dock-trenner" aria-hidden="true" />
          <button aria-label="Globale Suche öffnen" title="Suche (Strg/⌘ K)" onClick={() => setCommandOpen(true)}>
            <span>🔍</span>
          </button>
        </nav>
      )}
      <nav className="red-mobile-nav" aria-label="Mobile RED OS Navigation">
        {DOMAINS.filter((item) => ["home", "learning", "brain", "finance", "health", "ai"].includes(item.id)).map((item) => {
          const anz = item.module.reduce((s, m) => s + (m.badge?.(db) ?? 0), 0); // LX-016 (mobil: Summe der Domäne)
          return (
            <button
              key={item.id}
              className={domain.id === item.id ? "active" : ""}
              onClick={() => oeffne(domainHome(item))}
              aria-label={anz > 0 ? `${item.label} — ${anz} fällig` : item.label}
              style={{ position: "relative" }}
            >
              <span>{item.icon}</span>
              <small>{item.shortLabel}</small>
              {anz > 0 && (
                <span style={{ position: "absolute", top: 2, right: "50%", transform: "translateX(16px)", fontSize: 9.5, fontWeight: 700, padding: "0 5px", borderRadius: 999, background: "rgba(244,114,182,0.9)", color: "#1a1a2e" }}>{anz}</span>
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
function RedBoot({ anAus }: { anAus: boolean }) {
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
    <div className="red-boot" onClick={() => setSichtbar(false)} role="presentation">
      <div className="red-boot-kern">
        <span className="red-boot-ring" aria-hidden="true" />
        <span className="red-boot-logo">R</span>
      </div>
      <strong>RED OS</strong>
      <small>Dein persönliches Betriebssystem wird gestartet …</small>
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
        <button onClick={onClose} aria-label="Profil schließen">×</button>
      </div>
      <label>
        Profilbild / Emoji
        <input value={draftEmoji} maxLength={4} onChange={(event) => setDraftEmoji(event.target.value)} />
      </label>
      <label>
        Name
        <input value={draftName} onChange={(event) => setDraftName(event.target.value)} />
      </label>
      <label>
        Rolle / Ziel
        <input value={role} onChange={(event) => setRole(event.target.value)} />
      </label>
      <label>
        E-Mail
        <input type="email" value={draftEmail} onChange={(event) => setDraftEmail(event.target.value)} />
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
