import { useState } from "react";
import {
  leseTagesziel, setzeLeseTagesziel, gelesenHeute, tagesFortschritt,
} from "../services/LeseZiel";

/* 🎯 Lese-Tagesziel — kleine, rein additive Fortschrittsanzeige für den
 * Reader. Zeigt die HEUTE gelesenen Wörter gegen ein geräte-lokales
 * Tagesziel (Ergänzung zur bestehenden Wochen-Statistik). Liest den
 * heutigen Stand bei jedem Render frisch aus localStorage — die
 * Eltern-View (RedReader) rendert nach „🕸 Gelesen" ohnehin neu. */

const GOLD = "#c9a76a";       // Fortschritt
const GRUEN = "#3fb950";      // erreicht
const STAHL = "rgba(143,165,174,0.18)"; // Balken-Untergrund
const SCHNELL: readonly number[] = [25, 50, 100, 200];

export function LeseTagesziel() {
  const [ziel, setZiel] = useState<number>(() => leseTagesziel());
  const [bearbeiten, setBearbeiten] = useState(false);
  const heute = gelesenHeute();
  const f = tagesFortschritt(heute, ziel);

  const uebernehmen = (n: number) => {
    const z = Math.max(1, Math.floor(n || 0));
    setZiel(z);
    setzeLeseTagesziel(z);
  };

  return (
    <div className="wow-card" style={{ padding: "10px 14px", marginBottom: 10 }} data-e2e="lese-tagesziel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span style={{ fontSize: 13 }}>
          🎯 Lese-Tagesziel:{" "}
          {f.erreicht ? (
            <b style={{ color: GRUEN }}>{f.gelesen} / {f.ziel} Wörter — geschafft! 🎉</b>
          ) : heute === 0 ? (
            <span style={{ opacity: 0.75 }}>heute noch nichts gelesen · Ziel {f.ziel} Wörter</span>
          ) : (
            <b>{f.gelesen} / {f.ziel} Wörter <span style={{ opacity: 0.7, fontWeight: 400 }}>· noch {f.verbleibend}</span></b>
          )}
        </span>
        <button className="wow-chip" style={{ cursor: "pointer", fontSize: 11 }}
          aria-expanded={bearbeiten} aria-label="Tagesziel anpassen" data-e2e="tagesziel-bearbeiten"
          onClick={() => setBearbeiten((v) => !v)}>⚙ Ziel</button>
      </div>

      <div role="progressbar" aria-valuenow={f.prozent} aria-valuemin={0} aria-valuemax={100}
        aria-label={`Lese-Tagesziel: ${f.prozent} % erreicht`}
        style={{ marginTop: 8, height: 8, borderRadius: 999, background: STAHL, overflow: "hidden" }}>
        <div style={{ width: `${f.prozent}%`, height: "100%", borderRadius: 999,
          background: f.erreicht ? GRUEN : GOLD, transition: "width .3s ease" }} />
      </div>

      {bearbeiten && (
        <div style={{ marginTop: 9, display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 12 }}>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            Wörter pro Tag:
            <input type="number" min={1} max={100000} value={ziel} data-e2e="tagesziel-input"
              aria-label="Wörter pro Tag als Lese-Tagesziel"
              onChange={(e) => uebernehmen(Number(e.target.value))}
              style={{ width: 90 }} />
          </label>
          {SCHNELL.map((n) => (
            <button key={n} className="wow-chip" style={{ cursor: "pointer", fontSize: 11, ...(ziel === n ? { outline: `2px solid ${GOLD}`, fontWeight: 700 } : { opacity: 0.65 }) }}
              aria-pressed={ziel === n} aria-label={`Tagesziel ${n} Wörter`}
              onClick={() => uebernehmen(n)}>{n}</button>
          ))}
        </div>
      )}
    </div>
  );
}
