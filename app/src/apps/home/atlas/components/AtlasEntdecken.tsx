import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { findeLand, flaggeEmoji, formatEinwohner, kontinentLernpfad, landDesTages, leseWelt, rangliste, toggleWeltFavorit, toggleWunsch, type RangFeld } from "../services/WeltService";

/* ============================================================
 * RED Atlas — Entdecken: Ranglisten (rein abgeleitet) +
 * persönliche Reise-Wunschliste („will ich besuchen").
 * ============================================================ */

const RANG: { feld: RangFeld; label: string; einheit: (l: number) => string }[] = [
  { feld: "einwohner", label: "👥 Bevölkerung", einheit: (n) => formatEinwohner(n) },
  { feld: "bipMioUsd", label: "💰 Wirtschaft (BIP)", einheit: (n) => formatEinwohner(n) + " Mio. $" },
];

/* Kontinent-Diplom (AT-061): Bronze 25 % · Silber 50 % · Gold 100 % gelernt. */
function diplomMedaille(prozent: number): string {
  if (prozent >= 100) return "🥇";
  if (prozent >= 50) return "🥈";
  if (prozent >= 25) return "🥉";
  return "🌍";
}
function diplomTitel(prozent: number): string {
  if (prozent >= 100) return "Gold-Diplom (100 % gemeistert)";
  if (prozent >= 50) return "Silber-Diplom (ab 50 %)";
  if (prozent >= 25) return "Bronze-Diplom (ab 25 %)";
  return "Noch kein Diplom — ab 25 % gelernt";
}

export function AtlasEntdecken({ onLand, showToast }: { onLand: (iso3: string) => void; showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const welt = leseWelt(db);
  const [feld, setFeld] = useState<RangFeld>("einwohner");
  const liste = useMemo(() => rangliste(feld, 10), [feld]);
  const aktiv = RANG.find((r) => r.feld === feld)!;
  const wunschLaender = welt.wunsch.map((iso3) => findeLand(iso3)).filter(Boolean);
  const favLaender = welt.favoriten.map((iso3) => findeLand(iso3)).filter(Boolean);
  const heute = useMemo(() => landDesTages(), []);
  const pfad = useMemo(() => kontinentLernpfad(welt.gelernt), [welt.gelernt]);
  const verlaufLaender = welt.verlauf.map((iso3) => findeLand(iso3)).filter(Boolean);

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

      {/* Zuletzt geöffnet (AT-041) */}
      {verlaufLaender.length > 0 && (
        <section className="atlas-land-block" data-e2e="atlas-verlauf">
          <h3>🕘 Zuletzt geöffnet</h3>
          <div className="atlas-land-nachbarn">
            {verlaufLaender.map((l) => l && (
              <button key={l.iso3} className="atlas-chip" onClick={() => onLand(l.iso3)}>{flaggeEmoji(l.iso2)} {l.name}</button>
            ))}
          </div>
        </section>
      )}

      {/* Kontinent-Lernpfad (AT-033) */}
      <section className="atlas-land-block" data-e2e="atlas-lernpfad">
        <h3>🧭 Kontinent-Lernpfad</h3>
        {pfad.empfehlung && pfad.empfehlung.naechstes && (
          <button className="atlas-tagesland" style={{ marginBottom: 10 }} onClick={() => onLand(pfad.empfehlung!.naechstes!.iso3)} data-e2e="atlas-lernpfad-empf">
            <span className="atlas-tagesland-flagge">{flaggeEmoji(pfad.empfehlung.naechstes.iso2)}</span>
            <div>
              <p className="atlas-tagesland-label">Als Nächstes meistern: {pfad.empfehlung.kontinent} ({pfad.empfehlung.prozent}%)</p>
              <p className="atlas-tagesland-name">{pfad.empfehlung.naechstes.name}</p>
              <p className="red-muted" style={{ margin: 0, fontSize: 13 }}>Noch {pfad.empfehlung.gesamt - pfad.empfehlung.gelernt} Länder in {pfad.empfehlung.kontinent}</p>
            </div>
            <span className="atlas-tagesland-pfeil">→</span>
          </button>
        )}
        <div className="atlas-lernpfad-liste" data-e2e="atlas-diplome">
          {pfad.kontinente.map((k) => (
            <div key={k.kontinent} className="atlas-lernpfad-zeile">
              <span className="atlas-lernpfad-name" title={diplomTitel(k.prozent)}>{diplomMedaille(k.prozent)} {k.kontinent}</span>
              <span className="atlas-lernpfad-bar" role="progressbar" aria-valuenow={Math.round(k.prozent)} aria-valuemin={0} aria-valuemax={100} aria-label="Lernpfad-Fortschritt"><i style={{ width: `${k.prozent}%` }} /></span>
              <span className="atlas-lernpfad-wert">{k.gelernt}/{k.gesamt}</span>
            </div>
          ))}
        </div>
      </section>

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

      {/* Favoriten-Panel (AT-047) */}
      {favLaender.length > 0 && (
        <section className="atlas-land-block" data-e2e="atlas-favpanel">
          <h3>★ Favoriten-Länder <span className="red-muted" style={{ fontSize: 13 }}>({welt.favoriten.length})</span></h3>
          <div className="atlas-land-nachbarn">
            {favLaender.map((l) => l && (
              <span key={l.iso3} className="atlas-wunsch-chip">
                <button className="atlas-chip" onClick={() => onLand(l.iso3)}>{flaggeEmoji(l.iso2)} {l.name}</button>
                <button className="atlas-wunsch-x" onClick={() => { update(toggleWeltFavorit(l.iso3)); showToast(`${l.name} aus Favoriten entfernt`); }} aria-label="Aus Favoriten entfernen" title="Aus Favoriten entfernen">✕</button>
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="atlas-land-block">
        <h3>✈️ Reise-Wunschliste {welt.wunsch.length > 0 && <span className="red-muted" style={{ fontSize: 13 }}>({welt.wunsch.length})</span>}</h3>
        {wunschLaender.length === 0 ? (
          <p className="red-muted">Noch keine Wunsch-Länder. Öffne ein Land und tippe auf „✈️ Will ich besuchen".</p>
        ) : (
          <div className="atlas-land-nachbarn">
            {wunschLaender.map((l) => l && (
              <span key={l.iso3} className="atlas-wunsch-chip">
                <button className="atlas-chip" onClick={() => onLand(l.iso3)}>{flaggeEmoji(l.iso2)} {l.name}</button>
                <button className="atlas-wunsch-x" onClick={() => { update(toggleWunsch(l.iso3)); showToast(`${l.name} von der Wunschliste entfernt`); }} aria-label="Entfernen" title="Entfernen">✕</button>
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
