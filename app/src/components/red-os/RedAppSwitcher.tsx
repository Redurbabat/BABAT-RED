import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { X, Search } from "lucide-react";
import type { AktiveApp } from "../../settings/appModus";
import { APP_FAVORITEN } from "../../settings/appModus";
import { DOMAINS } from "../../registry/navigationRegistry";
import { RedDomainIcon } from "./RedDomainIcon";
import { RedModuleIcon } from "./RedModuleIcon";

/* ============================================================
 * 🪟 RED App-Umschalter — Instagram-artiger „Account"-Wechsel.
 * Öffnet über das Profil. Zeigt Schnellwahl-Apps (Kalender/Notizen/
 * Lernen/Gym), „Alle Bereiche" (Vollmodus) und WIRKLICH JEDEN Bereich
 * als eigene App — durchsuchbar, nach Domäne gruppiert. Reine UI —
 * Zustand lebt in settings/appModus.ts.
 * ============================================================ */

type RedAppSwitcherProps = {
  aktiv: AktiveApp;
  emoji: string;
  imAppModus: boolean;
  onWaehle: (app: AktiveApp) => void;
  onProfil: () => void;
  onSettings: () => void;
  onTheme: () => void;
  onClose: () => void;
  reduceMotion: boolean;
};

// Alle sichtbaren Bereiche (Modul↔Domäne), einzige vollständige Quelle: DOMAINS.
const GRUPPEN = DOMAINS.map((d) => ({
  id: d.id,
  label: d.shortLabel,
  accent: d.accent,
  module: d.module.filter((m) => !m.versteckt),
})).filter((g) => g.module.length > 0);

export function RedAppSwitcher({
  aktiv, emoji, imAppModus, onWaehle, onProfil, onSettings, onTheme, onClose, reduceMotion,
}: RedAppSwitcherProps) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();

  const treffer = useMemo(() => {
    if (!needle) return [];
    const out: { tab: string; label: string; domainId: string; accent: string }[] = [];
    for (const g of GRUPPEN) {
      for (const m of g.module) {
        if (m.label.toLowerCase().includes(needle)) {
          out.push({ tab: m.tab, label: m.label, domainId: g.id, accent: g.accent });
        }
      }
    }
    return out.slice(0, 60);
  }, [needle]);

  const kachel = (tab: string, label: string, domainId: string, accent: string) => (
    <button
      key={`${domainId}-${tab}`}
      type="button"
      className={`red-app-tile${aktiv === tab ? " active" : ""}`}
      style={{ "--space-accent": accent } as React.CSSProperties}
      onClick={() => onWaehle(tab as AktiveApp)}
      aria-label={`${label} als App öffnen`}
      title={label}
    >
      <span className="red-app-tile-ico"><RedModuleIcon tab={tab} domainId={domainId} size={22} /></span>
      <strong>{label}</strong>
    </button>
  );

  return (
    <div className="red-app-switcher-overlay" role="dialog" aria-label="App wählen" onClick={onClose}>
      <motion.div
        className="red-app-switcher"
        onClick={(e) => e.stopPropagation()}
        initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
        animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="red-app-switcher-head">
          <span className="red-app-switcher-avatar" aria-hidden>{imAppModus ? "🪟" : (emoji || "🙂")}</span>
          <div>
            <strong>App wechseln</strong>
            <small>Jeder Bereich als eigene App</small>
          </div>
          <button type="button" onClick={onClose} aria-label="Schließen"><X size={17} /></button>
        </div>

        <div className="red-app-switcher-search">
          <Search size={15} aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bereich suchen … (z. B. Kino, Rechner, Timer)"
            aria-label="Bereich suchen"
          />
        </div>

        <div className="red-app-switcher-scroll">
          {needle ? (
            treffer.length ? (
              <>
                <div className="red-app-switcher-label">{treffer.length} Treffer</div>
                <div className="red-app-switcher-grid">
                  {treffer.map((t) => kachel(t.tab, t.label, t.domainId, t.accent))}
                </div>
              </>
            ) : (
              <div className="red-app-switcher-leer" role="status">Kein Bereich gefunden.</div>
            )
          ) : (
            <>
              <div className="red-app-switcher-label">Deine Apps</div>
              <div className="red-app-switcher-grid">
                {APP_FAVORITEN.map((it) => (
                  <button
                    key={it.tab}
                    type="button"
                    className={`red-app-tile${aktiv === it.tab ? " active" : ""}`}
                    onClick={() => onWaehle(it.tab)}
                    aria-label={`${it.label} als App öffnen`}
                  >
                    <span className="red-app-tile-ico" aria-hidden>{it.icon}</span>
                    <strong>{it.label}</strong>
                  </button>
                ))}
                <button
                  type="button"
                  className={`red-app-tile red-app-tile-alle${aktiv === "alle" ? " active" : ""}`}
                  onClick={() => onWaehle("alle")}
                  aria-label="Alle Bereiche (Vollmodus)"
                >
                  <span className="red-app-tile-ico" aria-hidden>🔲</span>
                  <strong>Alle Bereiche</strong>
                </button>
              </div>

              {GRUPPEN.map((g) => (
                <div key={g.id}>
                  <div className="red-app-switcher-label red-app-switcher-group">
                    <RedDomainIcon domainId={g.id} size={14} /> {g.label}
                  </div>
                  <div className="red-app-switcher-grid">
                    {g.module.map((m) => kachel(m.tab, m.label, g.id, g.accent))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="red-app-switcher-foot">
          <button type="button" onClick={onProfil}>✏ Profil</button>
          <button type="button" onClick={onTheme}>🎨 Theme</button>
          {!imAppModus && <button type="button" onClick={onSettings}>⚙ Einstellungen</button>}
        </div>
      </motion.div>
    </div>
  );
}
