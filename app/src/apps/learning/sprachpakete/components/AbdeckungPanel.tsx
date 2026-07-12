import { useState } from "react";
import { gelerntSet, schwerSet, merkListe, lernAbdeckung, tagesZiel, setzeTagesZiel, heuteGelernt } from "../services/LernwerkzeugService";

/* ============================================================
 * 📈 Lern-Abdeckung eines Sprachpakets — gelernt/gemerkt/schwer + Fortschrittsbalken
 * + Tagesziel (Wörter/Tag) mit Heute-Fortschritt.
 * Reine Anzeige (aggregiert vorhandene localStorage-Zähler), kein neuer Speicher.
 * ============================================================ */
export function AbdeckungPanel({ gesamt, code, akzent }: { gesamt: number; code: string; akzent: string }) {
  const a = lernAbdeckung(gesamt, gelerntSet(code).size, merkListe(code).length, schwerSet(code).size);
  const [ziel, setZiel] = useState(() => tagesZiel());
  const heute = heuteGelernt();
  return (
    <div style={{ marginBottom: 14 }} data-e2e="abdeckung">
      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Lern-Abdeckung</div>
      <div style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
        <div style={{ width: `${a.prozent}%`, height: "100%", background: akzent }} />
      </div>
      <div style={{ display: "flex", gap: 14, fontSize: 12, opacity: 0.75, marginTop: 6, flexWrap: "wrap" }}>
        <span>✓ {a.gelernt} gelernt ({a.prozent}%)</span>
        <span>★ {a.gemerkt} gemerkt</span>
        <span style={{ color: a.schwer ? "#f87171" : undefined }}>✗ {a.schwer} schwer</span>
        <span style={{ opacity: 0.6 }}>von {a.gesamt}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 12 }}>
        <span style={{ opacity: 0.7 }}>🎯 Tagesziel:</span>
        <input type="number" min={1} max={200} value={ziel} onChange={(e) => setZiel(setzeTagesZiel(Number(e.target.value)))}
          aria-label="Tagesziel" style={{ width: 62, fontSize: 12, padding: "4px 6px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.14)", background: "rgba(255,255,255,0.05)", color: "inherit" }} />
        <span style={{ opacity: 0.7 }}>Wörter/Tag · heute {heute}/{ziel}{heute >= ziel ? " ✓" : ""}</span>
      </div>
    </div>
  );
}
