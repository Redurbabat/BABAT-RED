import { useState } from "react";
import {
  farbcodeDecode, naechsterE12, formatOhm, FARBEN,
  ZIFFER_FARBEN, MULTI_FARBEN, TOLERANZ_FARBEN, type FarbMeta,
} from "../../data/farbcode";

/* 🎨 Widerstands-Farbcode-Decoder — UI-Modus der Berechnungen-Ansicht.
 * Reine Ableitung aus der Ring-Auswahl, kein neuer Speicher. Gold-Graphit-Palette. */

const GOLD = "#e0404d";
const STAHL = "#8fa5ae";
const GRUEN = "#3fb950";
const ZIEGEL = "#b5675f";

type Rolle = "ziffer" | "multi" | "toleranz";
interface Band { rolle: Rolle; label: string }

function baenderFuer(anzahl: 4 | 5): Band[] {
  const ziffern: Band[] = [
    { rolle: "ziffer", label: "1. Ziffer" },
    { rolle: "ziffer", label: "2. Ziffer" },
  ];
  if (anzahl === 5) ziffern.push({ rolle: "ziffer", label: "3. Ziffer" });
  return [...ziffern, { rolle: "multi", label: "Multiplikator" }, { rolle: "toleranz", label: "Toleranz" }];
}

function optionen(rolle: Rolle): FarbMeta[] {
  return rolle === "ziffer" ? ZIFFER_FARBEN : rolle === "multi" ? MULTI_FARBEN : TOLERANZ_FARBEN;
}

const START_4 = ["gelb", "violett", "rot", "gold"];            // 4.7 kΩ ±5%
const START_5 = ["braun", "schwarz", "schwarz", "rot", "braun"]; // 10 kΩ ±1%

const hexOf = (id: string) => FARBEN.find((f) => f.id === id)?.hex ?? "#333";

export function FarbcodeDecoder() {
  const [anzahl, setAnzahl] = useState<4 | 5>(4);
  const [farben, setFarben] = useState<string[]>(START_4);

  const bs = baenderFuer(anzahl);
  const setAnz = (a: 4 | 5) => { setAnzahl(a); setFarben(a === 4 ? START_4 : START_5); };
  const setBand = (i: number, id: string) => setFarben((f) => f.map((x, j) => (j === i ? id : x)));

  const res = farbcodeDecode(farben);
  const e12 = res ? naechsterE12(res.ohm) : null;

  return (
    <div>
      <div style={{ fontWeight: 700 }}>Widerstands-Farbcode entschlüsseln (IEC 60062)</div>
      <div style={{ fontSize: 12.5, color: "var(--muted-c)", marginTop: 2, marginBottom: 10 }}>
        Ringe von links nach rechts wählen. Der Toleranzring (meist Gold/Silber) steht rechts, etwas abgesetzt.
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        {[4, 5].map((a) => (
          <button key={a} onClick={() => setAnz(a as 4 | 5)} style={{ fontWeight: anzahl === a ? 800 : 400 }}
            aria-pressed={anzahl === a}>
            {a} Ringe
          </button>
        ))}
      </div>

      {/* Widerstands-Vorschau (dekorativ) */}
      <div aria-hidden style={{ display: "flex", alignItems: "center", gap: 3, margin: "4px 0 14px", height: 34 }}>
        <div style={{ flex: 1, height: 3, background: STAHL, borderRadius: 2 }} />
        <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "0 12px", height: 34, background: "#d8c9a8", borderRadius: 9 }}>
          {farben.map((id, i) => (
            <div key={i} style={{ width: 7, height: 30, borderRadius: 2, background: hexOf(id), boxShadow: "inset 0 0 0 1px rgba(0,0,0,.28)" }} />
          ))}
        </div>
        <div style={{ flex: 1, height: 3, background: STAHL, borderRadius: 2 }} />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {bs.map((b, i) => (
          <div key={b.label} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <label htmlFor={`fc_${i}`} style={{ fontSize: 11.5, color: "var(--muted-c)" }}>{b.label}</label>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span aria-hidden style={{ width: 15, height: 15, borderRadius: 3, background: hexOf(farben[i]), boxShadow: "inset 0 0 0 1px rgba(0,0,0,.3)" }} />
              <select id={`fc_${i}`} aria-label={b.label} value={farben[i]} onChange={(e) => setBand(i, e.target.value)}>
                {optionen(b.rolle).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
          </div>
        ))}
      </div>

      {res ? (
        <div style={{ marginTop: 16, padding: "12px 14px", borderRadius: 10, border: `1px solid ${GOLD}44`, background: "var(--card-2, rgba(255,255,255,.03))" }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: GOLD }}>{res.anzeige}</div>
          <div style={{ fontSize: 13, color: "var(--muted-c)", marginTop: 4 }}>
            Toleranzbereich: {formatOhm(res.min)} … {formatOhm(res.max)}
          </div>
          {e12 && (
            <div style={{ fontSize: 13, marginTop: 6, color: e12.istNorm ? GRUEN : STAHL }}>
              {e12.istNorm ? `✓ Genormter E12-Vorzugswert (${e12.anzeige})` : `Nächster E12-Normwert: ${e12.anzeige}`}
            </div>
          )}
        </div>
      ) : (
        <div style={{ marginTop: 16, fontSize: 13, color: ZIEGEL }}>
          Diese Ring-Kombination ergibt keinen gültigen Wert — bitte je Ring eine gültige Farbe wählen.
        </div>
      )}
    </div>
  );
}
