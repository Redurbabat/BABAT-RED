import { motion } from "motion/react";
import { X } from "lucide-react";
import type { AktiveApp } from "../../settings/appModus";
import { APP_FAVORITEN } from "../../settings/appModus";
import { DOMAINS, domainHome } from "../../registry/navigationRegistry";
import { RedDomainIcon } from "./RedDomainIcon";

/* ============================================================
 * 🪟 RED App-Umschalter — Instagram-artiger „Account"-Wechsel.
 * Öffnet über das Profil. Zeigt Schnellwahl-Apps (Kalender/Notizen/
 * Lernen/Gym), „Alle Bereiche" (Vollmodus) und JEDEN Bereich als
 * eigene App. Reine UI — Zustand lebt in settings/appModus.ts.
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

export function RedAppSwitcher({
  aktiv, emoji, imAppModus, onWaehle, onProfil, onSettings, onTheme, onClose, reduceMotion,
}: RedAppSwitcherProps) {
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

        <div className="red-app-switcher-scroll">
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
          </div>

          <div className="red-app-switcher-label">Alle Bereiche</div>
          <div className="red-app-switcher-grid">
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

          <div className="red-app-switcher-label">Jeder Bereich als App</div>
          <div className="red-app-switcher-grid">
            {DOMAINS.map((d) => {
              const ziel = domainHome(d);
              return (
                <button
                  key={d.id}
                  type="button"
                  className={`red-app-tile${aktiv === ziel ? " active" : ""}`}
                  style={{ "--space-accent": d.accent } as React.CSSProperties}
                  onClick={() => onWaehle(ziel)}
                  aria-label={`${d.label} als App öffnen`}
                >
                  <span className="red-app-tile-ico"><RedDomainIcon domainId={d.id} size={22} /></span>
                  <strong>{d.shortLabel}</strong>
                </button>
              );
            })}
          </div>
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
