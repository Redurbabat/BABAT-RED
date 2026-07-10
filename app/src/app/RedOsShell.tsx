import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useDB } from "../hooks/useDB";
import { saveProfil, toggleDark } from "../apps/settings/einstellungen/services/EinstellungenService";
import type { SpaceId, TabId } from "./redOsSpaces";
import { getSpace, SIGNATUR_ART } from "./redOsSpaces";
import { DOMAINS, domainHome, domainVonTab } from "../registry/navigationRegistry";
import { modulSichtbar } from "../apps/settings/module/services/ModulFlagService";
import { preloadTab } from "../registry/moduleRegistry";
import { immersionsTabLabel, immersionsDomainLabel, immersionStufe } from "../settings/immersion";
import { leseFavoriten } from "../settings/favoriten";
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
  const [fokus, setFokus] = useState(false); // 500er #488: Fokus-Modus (nur Inhalt)
  const [db, update] = useDB();

  // neu #44: nach einem Tab-Wechsel den Fokus auf den Hauptinhalt setzen —
  // Tastatur-/Screenreader-Nutzer landen im neuen Inhalt (nicht am Seitenanfang).
  // Erst nach dem ersten Mount, damit der Fokus beim Laden nicht gestohlen wird.
  const ersterRender = useRef(true);
  useEffect(() => {
    if (ersterRender.current) { ersterRender.current = false; return; }
    document.getElementById("red-hauptinhalt")?.focus({ preventScroll: true });
    // neu #68: aktiven Sektions-Nav-Eintrag in den sichtbaren Bereich holen
    // (falls die Sektions-Nav auf schmalen Schirmen scrollt).
    document.querySelector<HTMLElement>(".red-section-item.active")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeTab]);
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
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const shellStyle = { "--active-accent": space.accent } as React.CSSProperties;
  const initials = useMemo(() => (db.profil.name || "RED").slice(0, 2).toUpperCase(), [db.profil.name]);

  return (
    <div className={`red-os-shell wow-shell${collapsed ? " is-collapsed" : ""}`} style={shellStyle} data-fokus={fokus ? "1" : undefined}>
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
          {/* 500er #488: Fokus-Modus — Nav/Chrome ausblenden, nur der Inhalt */}
          <button className="red-fokus-knopf" onClick={() => setFokus(true)}
            aria-label="Fokus-Modus" title="Fokus-Modus: nur der Inhalt (Esc oder Klick beendet)">◱</button>
        </header>

        <div className="red-workspace">
          {/* neu #38: bei voller Immersion trägt die Nav kurdische Labels → lang="ku" */}
          <nav className="red-section-sidebar" aria-label={`${domain.label} Navigation`} lang={immersionStufe() >= 3 ? "ku" : undefined}>
            <div className="red-section-title">
              <span>{domain.icon}</span>
              <strong>{domain.shortLabel}</strong>
            </div>
            {leseFavoriten().length > 0 && (
              <div style={{ display: "flex", gap: 4, flexWrap: "wrap", padding: "2px 4px 8px" }} aria-label="Favoriten">
                {leseFavoriten().map((tab) => {
                  const meta = alleTabsMitMeta()[tab];
                  return meta ? (
                    <button key={tab} title={meta.label} aria-label={meta.label} onClick={() => onNavigate(tab)}
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "3px 7px", cursor: "pointer", fontSize: 13, color: "inherit" }}>
                      {meta.icon}
                    </button>
                  ) : null;
                })}
              </div>
            )}
            {domain.module.filter((item) => modulSichtbar(item.tab) && !item.versteckt).map((item) => {
              const anz = item.badge?.(db) ?? 0; // LX-016: Fällig-Zähler
              return (
                <button
                  key={item.tab}
                  className={`red-section-item${item.tab === activeTab ? " active" : ""}`}
                  aria-current={item.tab === activeTab ? "page" : undefined}
                  onClick={() => onNavigate(item.tab)}
                  onMouseEnter={() => preloadTab(item.tab)}
                  onFocus={() => preloadTab(item.tab)}
                  title={anz > 0 ? `${item.label} — ${anz} fällig` : item.label}
                >
                  <span>{item.icon}</span>
                  <strong>{immersionsTabLabel(item.tab, item.label)}</strong>
                  {anz > 0 && (
                    <span data-e2e="nav-badge" style={{ marginLeft: "auto", fontSize: 10.5, fontWeight: 700, padding: "1px 7px", borderRadius: 999, background: "rgba(244,114,182,0.25)", color: "#f9a8d4" }}>{anz}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <motion.main
            id="red-hauptinhalt" tabIndex={-1}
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
      {/* 500er #488: Fokus-Modus verlassen */}
      {fokus && (
        <button className="red-fokus-verlassen" onClick={() => setFokus(false)}
          aria-label="Fokus-Modus verlassen" title="Fokus-Modus verlassen (Esc)">◲ Fokus aus</button>
      )}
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
    <div className="red-boot" onClick={() => setSichtbar(false)} role="presentation">
      <div className="red-boot-kern">
        <span className="red-boot-ring" aria-hidden="true" />
        <span className="red-boot-logo">R</span>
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
        // neu #61: Safe-Area — über der Mobile-Nav UND dem Home-Indicator bleiben
        position: "fixed", right: 18, bottom: "calc(84px + env(safe-area-inset-bottom, 0px))", zIndex: 40,
        width: 40, height: 40, borderRadius: 999, cursor: "pointer",
        background: "rgba(20,22,30,0.85)", border: "1px solid rgba(255,255,255,0.18)",
        color: "inherit", fontSize: 17, backdropFilter: "blur(6px)",
      }}
    >↑</button>
  );
}
