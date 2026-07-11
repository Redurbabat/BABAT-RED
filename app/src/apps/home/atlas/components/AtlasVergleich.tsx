import { useMemo, useState } from "react";
import { distanzKm, findeLand, flaggeEmoji, formatEinwohner, grenzKette, sucheLaender, type WeltLand } from "../services/WeltService";

/* ============================================================
 * RED Atlas — Länder-Vergleich (AT-027) + Reise-Distanz (AT-028).
 * Zwei Länder wählen → Fakten nebeneinander, Sieger-Markierung,
 * Großkreis-Distanz zwischen den Hauptstädten. Rein abgeleitet.
 * ============================================================ */

export function AtlasVergleich({ onLand }: { onLand: (iso3: string) => void }) {
  const [aIso, setAIso] = useState("CHE");
  const [bIso, setBIso] = useState("JPN");
  const a = findeLand(aIso);
  const b = findeLand(bIso);
  const distanz = useMemo(() => (a && b ? distanzKm(a, b) : 0), [a, b]);
  const kette = useMemo(() => grenzKette(aIso, bIso), [aIso, bIso]);

  return (
    <div className="atlas-vergleich">
      <h2 className="atlas-land-name">⚖️ Länder-Vergleich</h2>
      <div className="atlas-vgl-waehler">
        <LandWahl label="Land A" iso={aIso} onWahl={setAIso} />
        <span className="atlas-vgl-vs">vs</span>
        <LandWahl label="Land B" iso={bIso} onWahl={setBIso} />
      </div>

      {a && b && (
        <>
          <div className="atlas-vgl-tabelle">
            <div className="atlas-vgl-kopf">
              <button className="atlas-vgl-flagge" onClick={() => onLand(a.iso3)}>{flaggeEmoji(a.iso2)}<span>{a.name}</span></button>
              <span />
              <button className="atlas-vgl-flagge" onClick={() => onLand(b.iso3)}>{flaggeEmoji(b.iso2)}<span>{b.name}</span></button>
            </div>
            <VglZeile label="Einwohner" a={a.einwohner} b={b.einwohner} fmt={formatEinwohner} />
            <VglZeile label="BIP (Mio. $)" a={a.bipMioUsd} b={b.bipMioUsd} fmt={formatEinwohner} />
            <VglText label="Kontinent" a={a.kontinent} b={b.kontinent} />
            <VglText label="Hauptstadt" a={a.hauptstadt ?? "—"} b={b.hauptstadt ?? "—"} />
            <VglText label="Region" a={a.subregion} b={b.subregion} />
          </div>

          <div className="atlas-vgl-distanz" data-e2e="atlas-distanz">
            ✈️ Entfernung {a.hauptstadt ?? a.name} ↔ {b.hauptstadt ?? b.name}: <strong>{distanz.toLocaleString("de-CH")} km</strong>
            <span className="red-muted"> · ca. {Math.round(distanz / 800)} h Flug</span>
          </div>

          {/* Grenzkette (AT-036): kürzester Landweg über Landgrenzen */}
          <div className="atlas-vgl-kette" data-e2e="atlas-grenzkette">
            {aIso === bIso ? (
              <span className="red-muted">Gleiches Land gewählt.</span>
            ) : kette ? (
              <>
                <p className="atlas-vgl-kette-titel">🗺️ Landweg ({kette.length - 1} {kette.length - 1 === 1 ? "Grenze" : "Grenzen"}):</p>
                <div className="atlas-vgl-kette-pfad">
                  {kette.map((l, i) => (
                    <span key={l.iso3}>
                      <button className="atlas-chip" onClick={() => onLand(l.iso3)}>{flaggeEmoji(l.iso2)} {l.name}</button>
                      {i < kette.length - 1 && <span className="atlas-vgl-kette-pfeil">→</span>}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <span className="red-muted">🌊 Kein Landweg — die beiden Länder sind über Grenzen nicht verbunden (andere Landmasse/Insel).</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function LandWahl({ label, iso, onWahl }: { label: string; iso: string; onWahl: (iso3: string) => void }) {
  const [q, setQ] = useState("");
  const land = findeLand(iso);
  const treffer = q.trim().length >= 2 ? sucheLaender(q).slice(0, 6) : [];
  return (
    <div className="atlas-vgl-wahl">
      <label className="red-muted" style={{ fontSize: 12 }}>{label}</label>
      <div className="atlas-vgl-aktuell">{land && `${flaggeEmoji(land.iso2)} ${land.name}`}</div>
      <input
        className="atlas-globus-suchfeld"
        type="search"
        placeholder="🔎 anderes Land …"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label={`${label} suchen`}
      />
      {treffer.length > 0 && (
        <ul className="atlas-globus-treffer" role="listbox">
          {treffer.map((l: WeltLand) => (
            <li key={l.iso3}>
              <button role="option" aria-selected={false} onClick={() => { onWahl(l.iso3); setQ(""); }}>{flaggeEmoji(l.iso2)} {l.name}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function VglZeile({ label, a, b, fmt }: { label: string; a: number; b: number; fmt: (n: number) => string }) {
  return (
    <div className="atlas-vgl-zeile">
      <span className={`atlas-vgl-a${a > b ? " sieger" : ""}`}>{fmt(a)}</span>
      <span className="atlas-vgl-label">{label}</span>
      <span className={`atlas-vgl-b${b > a ? " sieger" : ""}`}>{fmt(b)}</span>
    </div>
  );
}
function VglText({ label, a, b }: { label: string; a: string; b: string }) {
  return (
    <div className="atlas-vgl-zeile">
      <span className="atlas-vgl-a">{a}</span>
      <span className="atlas-vgl-label">{label}</span>
      <span className="atlas-vgl-b">{b}</span>
    </div>
  );
}
