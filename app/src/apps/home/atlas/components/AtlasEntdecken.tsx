import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { findeLand, flaggeEmoji, formatEinwohner, landDesTages, leseWelt, rangliste, toggleWunsch, type RangFeld } from "../services/WeltService";

/* ============================================================
 * RED Atlas — Entdecken: Ranglisten (rein abgeleitet) +
 * persönliche Reise-Wunschliste („will ich besuchen").
 * ============================================================ */

const RANG: { feld: RangFeld; label: string; einheit: (l: number) => string }[] = [
  { feld: "einwohner", label: "👥 Bevölkerung", einheit: (n) => formatEinwohner(n) },
  { feld: "bipMioUsd", label: "💰 Wirtschaft (BIP)", einheit: (n) => formatEinwohner(n) + " Mio. $" },
];

export function AtlasEntdecken({ onLand, showToast }: { onLand: (iso3: string) => void; showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const welt = leseWelt(db);
  const [feld, setFeld] = useState<RangFeld>("einwohner");
  const liste = useMemo(() => rangliste(feld, 10), [feld]);
  const aktiv = RANG.find((r) => r.feld === feld)!;
  const wunschLaender = welt.wunsch.map((iso3) => findeLand(iso3)).filter(Boolean);
  const heute = useMemo(() => landDesTages(), []);

  return (
    <div className="atlas-entdecken">
      <h2 className="atlas-land-name">🏆 Entdecken</h2>

      <button className="atlas-tagesland" onClick={() => onLand(heute.iso3)} data-e2e="atlas-tagesland">
        <span className="atlas-tagesland-flagge">{flaggeEmoji(heute.iso2)}</span>
        <div>
          <p className="atlas-tagesland-label">🗓️ Land des Tages</p>
          <p className="atlas-tagesland-name">{heute.name}</p>
          <p className="red-muted" style={{ margin: 0, fontSize: 13 }}>{heute.hauptstadt} · {heute.kontinent} · {formatEinwohner(heute.einwohner)}</p>
        </div>
        <span className="atlas-tagesland-pfeil">→</span>
      </button>

      <section className="atlas-land-block">
        <h3>Top 10 — {aktiv.label}</h3>
        <div className="atlas-land-nachbarn" style={{ marginBottom: 10 }}>
          {RANG.map((r) => (
            <button key={r.feld} className={`atlas-chip${feld === r.feld ? " active" : ""}`} onClick={() => setFeld(r.feld)} data-e2e={`atlas-rang-${r.feld}`}>{r.label}</button>
          ))}
        </div>
        <ol className="atlas-rangliste">
          {liste.map((l, i) => (
            <li key={l.iso3}>
              <button className="atlas-rang-zeile" onClick={() => onLand(l.iso3)}>
                <span className="atlas-rang-nr">{i + 1}</span>
                <span className="atlas-rang-flagge">{flaggeEmoji(l.iso2)}</span>
                <span className="atlas-rang-name">{l.name}</span>
                <span className="atlas-rang-wert">{aktiv.einheit(l[feld])}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="atlas-land-block">
        <h3>✈️ Reise-Wunschliste {welt.wunsch.length > 0 && <span className="red-muted" style={{ fontSize: 13 }}>({welt.wunsch.length})</span>}</h3>
        {wunschLaender.length === 0 ? (
          <p className="red-muted">Noch keine Wunsch-Länder. Öffne ein Land und tippe auf „✈️ Will ich besuchen".</p>
        ) : (
          <div className="atlas-land-nachbarn">
            {wunschLaender.map((l) => l && (
              <span key={l.iso3} className="atlas-wunsch-chip">
                <button className="atlas-chip" onClick={() => onLand(l.iso3)}>{flaggeEmoji(l.iso2)} {l.name}</button>
                <button className="atlas-wunsch-x" onClick={() => { update(toggleWunsch(l.iso3)); showToast(`${l.name} von der Wunschliste entfernt`); }} aria-label="Entfernen">✕</button>
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
