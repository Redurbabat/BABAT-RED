import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, Layers3, Search, Star, X } from "lucide-react";
import type { AktiveApp } from "../../settings/appModus";
import { useAppFavoriten, toggleAppFavorit, istAppFavorit } from "../../settings/appFavoriten";
import { useAppVerlauf } from "../../settings/appVerlauf";
import {
  BEREICH_APPS,
  bereichAppVonTab,
  normalisiereBereichTab,
  type BereichApp,
} from "../../settings/appCatalog";
import { RedDomainIcon } from "./RedDomainIcon";
import { useFocusTrap } from "../../hooks/useFocusTrap";
import "./RedAppSwitcher.css";

/* ============================================================
 * 🪟 RED App-Umschalter — Instagram-artiger „Account"-Wechsel.
 * Öffnet über das Profil. „Deine Apps" = selbst gewählte Favoriten
 * (Stern), „Alle Bereiche" = Vollmodus, dazu WIRKLICH JEDER Bereich
 * als eigene App — durchsuchbar, nach Domäne gruppiert. Reine UI —
 * Zustand in settings/appModus.ts + settings/appFavoriten.ts.
 * ============================================================ */

type RedAppSwitcherProps = {
  aktiv: AktiveApp;
  name: string;
  onWaehle: (app: AktiveApp) => void;
  onBack: () => void;
  onClose: () => void;
  reduceMotion: boolean;
};

export function RedAppSwitcher({
  aktiv,
  name,
  onWaehle,
  onBack,
  onClose,
  reduceMotion,
}: RedAppSwitcherProps) {
  const dialogRef = useFocusTrap<HTMLElement>(true);
  const [query, setQuery] = useState("");
  const favoriten = useAppFavoriten();
  const verlauf = useAppVerlauf();
  const needle = query.trim().toLocaleLowerCase("de");
  const aktiveDomainId = aktiv === "alle" ? null : bereichAppVonTab(aktiv).id;

  const treffer = useMemo(() => {
    if (!needle) return [];
    return BEREICH_APPS.filter((app) => (
      `${app.label} ${app.shortLabel} ${app.tone}`.toLocaleLowerCase("de").includes(needle)
    ));
  }, [needle]);

  const favMeta = favoriten
    .map(bereichAppVonTab)
    .filter((app, index, apps) => apps.findIndex((item) => item.id === app.id) === index);
  const favoritenIds = new Set(favMeta.map((app) => app.id));
  const verlaufMeta = verlauf
    .map((tab) => bereichAppVonTab(normalisiereBereichTab(tab)))
    .filter((app, index, apps) => (
      !favoritenIds.has(app.id) && apps.findIndex((item) => item.id === app.id) === index
    ))
    .slice(0, 4);

  const kachel = (app: BereichApp) => {
    const favorit = istAppFavorit(app.homeTab);
    const aktivJetzt = aktiveDomainId === app.id;
    return (
      <div className="red-app-tile-wrap" key={app.id}>
        <button
          type="button"
          className={`red-app-tile${aktivJetzt ? " active" : ""}`}
          style={{ "--space-accent": app.accent } as React.CSSProperties}
          onClick={() => onWaehle(app.homeTab as AktiveApp)}
          aria-label={`${app.label} als eigene App öffnen`}
          aria-current={aktivJetzt ? "page" : undefined}
        >
          <span className="red-app-tile-ico"><RedDomainIcon domainId={app.id} size={22} /></span>
          <span className="red-app-tile-copy">
            <strong>{app.shortLabel}</strong>
            <small>{app.tone}</small>
          </span>
        </button>
        <button
          type="button"
          className={`red-app-star${favorit ? " on" : ""}`}
          onClick={(event) => {
            event.stopPropagation();
            toggleAppFavorit(app.homeTab);
          }}
          aria-label={favorit ? `${app.label} aus Favoriten entfernen` : `${app.label} zu Favoriten hinzufügen`}
          aria-pressed={favorit}
        >
          <Star size={15} fill={favorit ? "currentColor" : "none"} />
        </button>
      </div>
    );
  };

  return (
    <div className="red-app-switcher-overlay" role="presentation" onClick={onClose}>
      <motion.section
        ref={dialogRef}
        className="red-app-switcher"
        role="dialog"
        aria-modal="true"
        aria-label="Bereich wechseln"
        onClick={(event) => event.stopPropagation()}
        initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.985 }}
        animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <header className="red-app-switcher-head">
          <button type="button" onClick={onBack} aria-label="Zurück zum Profil"><ChevronLeft size={18} /></button>
          <div>
            <strong>Bereich wechseln</strong>
            <small>{name || "Dein Profil"} · jede App bleibt für sich</small>
          </div>
          <button type="button" onClick={onClose} aria-label="Schließen"><X size={18} /></button>
        </header>

        <label className="red-app-switcher-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Bereich suchen"
            aria-label="Bereich suchen"
            autoFocus
          />
        </label>

        <div className="red-app-switcher-scroll">
          {needle ? (
            treffer.length > 0 ? (
              <>
                <div className="red-app-switcher-label">Suchergebnisse</div>
                <div className="red-app-switcher-grid">{treffer.map(kachel)}</div>
              </>
            ) : <div className="red-app-switcher-leer" role="status">Kein Bereich gefunden.</div>
          ) : (
            <>
              <div className="red-app-switcher-label"><Star size={13} /> Favoriten</div>
              {favMeta.length > 0 ? (
                <div className="red-app-switcher-grid red-app-switcher-favorites">{favMeta.map(kachel)}</div>
              ) : (
                <div className="red-app-switcher-leer" role="status">Markiere unten einen Bereich mit dem Stern.</div>
              )}

              {verlaufMeta.length > 0 && (
                <>
                  <div className="red-app-switcher-label">Zuletzt verwendet</div>
                  <div className="red-app-switcher-grid">{verlaufMeta.map(kachel)}</div>
                </>
              )}

              <div className="red-app-switcher-label"><Layers3 size={13} /> Alle Bereiche</div>
              <div className="red-app-switcher-grid">{BEREICH_APPS.map(kachel)}</div>
            </>
          )}
        </div>

        <footer className="red-app-switcher-foot">
          <button type="button" className={aktiv === "alle" ? "active" : ""} onClick={() => onWaehle("alle")}>
            <Layers3 size={16} /> Gesamtes RED OS anzeigen
          </button>
        </footer>
      </motion.section>
    </div>
  );
}
