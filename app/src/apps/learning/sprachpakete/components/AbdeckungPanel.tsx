import { useState } from "react";
import type { PaketWort } from "../services/SprachpaketeService";
import { gelerntSet, schwerSet, merkListe, lernAbdeckung, tagesZiel, setzeTagesZiel, heuteGelernt, baueStudienblatt, posVerteilung } from "../services/LernwerkzeugService";
import { ladeHerunter } from "../../../../utils/portabel";

/* ============================================================
 * 📈 Lern-Abdeckung eines Sprachpakets — gelernt/gemerkt/schwer + Fortschrittsbalken
 * + Tagesziel (Wörter/Tag) mit Heute-Fortschritt.
 * Reine Anzeige (aggregiert vorhandene localStorage-Zähler), kein neuer Speicher.
 * ============================================================ */
export function AbdeckungPanel({ gesamt, code, akzent, woerter }: { gesamt: number; code: string; akzent: string; woerter: PaketWort[] }) {
  const a = lernAbdeckung(gesamt, gelerntSet(code).size, merkListe(code).length, schwerSet(code).size);
  const [ziel, setZiel] = useState(() => tagesZiel());
  const heute = heuteGelernt();
  function exportBlatt() {
    const merk = new Set(merkListe(code));
    const auswahl = merk.size ? woerter.filter((w) => merk.has(w.w)) : woerter.slice(0, 100);
    ladeHerunter(`lernblatt-${code}.md`, baueStudienblatt(auswahl, `Lernblatt ${code}`), "text/markdown");
  }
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
      {(() => {
        const pv = posVerteilung(woerter);
        const labels: [string, string][] = [["noun", "Nomen"], ["verb", "Verben"], ["adj", "Adjektive"], ["adv", "Adverbien"], ["sonstige", "Sonstige"]];
        const gesamt = Object.values(pv).reduce((a, b) => a + b, 0) || 1;
        return (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.7, marginBottom: 6 }}>Wortarten</div>
            {labels.filter(([k]) => pv[k] > 0).map(([k, label]) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                <span style={{ width: 70, fontSize: 11, opacity: 0.7 }}>{label}</span>
                <div style={{ flex: 1, height: 10, background: "rgba(255,255,255,0.05)", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${(pv[k] / gesamt) * 100}%`, height: "100%", background: akzent, opacity: 0.6 }} />
                </div>
                <span style={{ width: 40, fontSize: 11, textAlign: "right", opacity: 0.7 }}>{pv[k]}</span>
              </div>
            ))}
          </div>
        );
      })()}
      <button onClick={exportBlatt} className="wow-chip" style={{ cursor: "pointer", fontSize: 11, marginTop: 10 }} title="Gemerkte (oder erste 100) Wörter als Markdown-Lernblatt">📄 Lernblatt exportieren</button>
    </div>
  );
}
