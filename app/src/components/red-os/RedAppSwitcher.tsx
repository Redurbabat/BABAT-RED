import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { X, Search, Star } from "lucide-react";
import type { AktiveApp } from "../../settings/appModus";
import { APP_FAVORITEN } from "../../settings/appModus";
import type { TabId } from "../../app/redOsSpaces";
import { DOMAINS } from "../../registry/navigationRegistry";
import { useAppFavoriten, toggleAppFavorit, istAppFavorit } from "../../settings/appFavoriten";
import { useAppVerlauf } from "../../settings/appVerlauf";
import { RedDomainIcon } from "./RedDomainIcon";
import { RedModuleIcon } from "./RedModuleIcon";

/* ============================================================
 * 🪟 RED App-Umschalter — Instagram-artiger „Account"-Wechsel.
 * Öffnet über das Profil. „Deine Apps" = selbst gewählte Favoriten
 * (Stern), „Alle Bereiche" = Vollmodus, dazu WIRKLICH JEDER Bereich
 * als eigene App — durchsuchbar, nach Domäne gruppiert. Reine UI —
 * Zustand in settings/appModus.ts + settings/appFavoriten.ts.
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

interface BereichMeta { tab: TabId; label: string; domainId: string; accent: string; }

// Alle sichtbaren Bereiche (Modul↔Domäne), einzige vollständige Quelle: DOMAINS.
const GRUPPEN = DOMAINS.map((d) => ({
  id: d.id,
  label: d.shortLabel,
  accent: d.accent,
  module: d.module.filter((m) => !m.versteckt).map((m): BereichMeta => ({ tab: m.tab, label: m.label, domainId: d.id, accent: d.accent })),
})).filter((g) => g.module.length > 0);

// Voll-Lookup für die Favoriten-Auflösung — inkl. versteckter Tabs (z. B.
// gym/learning sind in ihrer Domäne versteckt, sollen aber als App-Favorit gehen).
const META = new Map<TabId, BereichMeta>();
for (const d of DOMAINS) for (const m of d.module) if (!META.has(m.tab)) META.set(m.tab, { tab: m.tab, label: m.label, domainId: d.id, accent: d.accent });
// Freundlichere Labels für die 4 Standard-Apps (Kalender statt „Cockpit", Lernen statt „Übersicht").
const FAV_LABEL = new Map<TabId, string>(APP_FAVORITEN.map((i) => [i.tab, i.label]));

export function RedAppSwitcher({
  aktiv, emoji, imAppModus, onWaehle, onProfil, onSettings, onTheme, onClose, reduceMotion,
}: RedAppSwitcherProps) {
  const [query, setQuery] = useState("");
  const favoriten = useAppFavoriten();
  const verlauf = useAppVerlauf();
  const needle = query.trim().toLowerCase();

  const treffer = useMemo(() => {
    if (!needle) return [];
    const out: BereichMeta[] = [];
    for (const g of GRUPPEN) for (const m of g.module) if (m.label.toLowerCase().includes(needle)) out.push(m);
    return out.slice(0, 60);
  }, [needle]);

  const favMeta = favoriten
    .map((t) => { const m = META.get(t); return m ? { ...m, label: FAV_LABEL.get(t) ?? m.label } : undefined; })
    .filter((m): m is BereichMeta => !!m);

  // 🕘 Zuletzt genutzt — was NICHT schon in „Deine Apps" ist (kein Doppel), max 6.
  const verlaufMeta = verlauf
    .filter((t) => !favoriten.includes(t))
    .map((t) => META.get(t))
    .filter((m): m is BereichMeta => !!m)
    .slice(0, 6);

  const kachel = (m: BereichMeta) => {
    const fav = istAppFavorit(m.tab);
    return (
      <div className="red-app-tile-wrap" key={`${m.domainId}-${m.tab}`}>
        <button
          type="button"
          className={`red-app-tile${aktiv === m.tab ? " active" : ""}`}
          style={{ "--space-accent": m.accent } as React.CSSProperties}
          onClick={() => onWaehle(m.tab as AktiveApp)}
          aria-label={`${m.label} als App öffnen`}
          title={m.label}
        >
          <span className="red-app-tile-ico"><RedModuleIcon tab={m.tab} domainId={m.domainId} size={22} /></span>
          <strong>{m.label}</strong>
        </button>
        <button
          type="button"
          className={`red-app-star${fav ? " on" : ""}`}
          onClick={(e) => { e.stopPropagation(); toggleAppFavorit(m.tab); }}
          aria-label={fav ? `${m.label} aus „Deine Apps" lösen` : `${m.label} an „Deine Apps" anheften`}
          aria-pressed={fav}
          title={fav ? 'Aus „Deine Apps" lösen' : 'An „Deine Apps" anheften'}
        >
          <Star size={13} fill={fav ? "currentColor" : "none"} />
        </button>
      </div>
    );
  };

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
                <div className="red-app-switcher-grid">{treffer.map(kachel)}</div>
              </>
            ) : (
              <div className="red-app-switcher-leer" role="status">Kein Bereich gefunden.</div>
            )
          ) : (
            <>
              <div className="red-app-switcher-label">Deine Apps</div>
              <div className="red-app-switcher-grid">
                {favMeta.map(kachel)}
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
              {favMeta.length === 0 && (
                <div className="red-app-switcher-leer" role="status">Tippe unten den ⭐ an einem Bereich, um ihn hier anzuheften.</div>
              )}

              {verlaufMeta.length > 0 && (
                <>
                  <div className="red-app-switcher-label">Zuletzt genutzt</div>
                  <div className="red-app-switcher-grid">{verlaufMeta.map(kachel)}</div>
                </>
              )}

              {GRUPPEN.map((g) => (
                <div key={g.id}>
                  <div className="red-app-switcher-label red-app-switcher-group">
                    <RedDomainIcon domainId={g.id} size={14} /> {g.label}
                  </div>
                  <div className="red-app-switcher-grid">{g.module.map(kachel)}</div>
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
