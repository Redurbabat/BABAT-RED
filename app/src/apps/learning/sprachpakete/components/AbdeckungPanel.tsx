import { useState } from "react";
import type { PaketWort } from "../services/SprachpaketeService";
import { gelerntSet, schwerSet, merkListe, lernAbdeckung, tagesZiel, setzeTagesZiel, heuteGelernt, baueStudienblatt, posVerteilung, leitnerVerteilung, faelligeAnzahl, verlaufHeatmap, gesamtGelernt, lernVerlauf } from "../services/LernwerkzeugService";
import { ladeHerunter } from "../../../../utils/portabel";

/* ============================================================
 * 📈 Lern-Abdeckung eines Sprachpakets — gelernt/gemerkt/schwer + Fortschrittsbalken
 * + Tagesziel (Wörter/Tag) mit Heute-Fortschritt.
 * Reine Anzeige (aggregiert vorhandene localStorage-Zähler), kein neuer Speicher.
 * ============================================================ */
export function AbdeckungPanel({ gesamt, code, akzent, woerter, alleCodes = [] }: { gesamt: number; code: string; akzent: string; woerter: PaketWort[]; alleCodes?: string[] }) {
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
      <div role="progressbar" aria-valuenow={Math.round(a.prozent)} aria-valuemin={0} aria-valuemax={100} aria-label="Abdeckung" style={{ height: 10, borderRadius: 5, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
        <div style={{ width: `${a.prozent}%`, height: "100%", background: akzent }} />
      </div>
      <div style={{ display: "flex", gap: 14, fontSize: 12, opacity: 0.75, marginTop: 6, flexWrap: "wrap" }}>
        <span>✓ {a.gelernt} gelernt ({a.prozent}%)</span>
        <span>★ {a.gemerkt} gemerkt</span>
        <span style={{ color: a.schwer ? "var(--red-ink-schlecht)" : undefined }}>✗ {a.schwer} schwer</span>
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
      {(() => {
        const lv = leitnerVerteilung(code);
        const gesamt = Object.values(lv).reduce((a, b) => a + b, 0);
        return gesamt > 0 ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.7, marginBottom: 6 }}>Leitner-Boxen (Wiederholungsstufe){faelligeAnzahl(code) > 0 ? ` · ${faelligeAnzahl(code)} fällig` : ""}</div>
            <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 40 }}>
              {[1, 2, 3, 4, 5].map((b) => {
                const max = Math.max(...Object.values(lv), 1);
                return (
                  <div key={b} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }} title={`Box ${b}: ${lv[b]} Wörter`}>
                    <div style={{ width: "100%", maxWidth: 34, height: `${Math.max(3, (lv[b] / max) * 30)}px`, background: akzent, opacity: 0.4 + b * 0.1, borderRadius: 3 }} />
                    <span style={{ fontSize: 9, opacity: 0.5 }}>{b}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null;
      })()}
      {(() => {
        const hm = verlaufHeatmap(lernVerlauf(), undefined, 30);
        const max = Math.max(1, ...hm.map((d) => d.anzahl));
        const aktiv = hm.filter((d) => d.anzahl > 0).length;
        return aktiv > 0 ? (
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.7, marginBottom: 6 }}>Aktivität (30 Tage · {aktiv} aktive)</div>
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
              {hm.map((d) => (
                <div key={d.datum} title={`${d.datum}: ${d.anzahl}`} style={{ width: 11, height: 11, borderRadius: 2, background: d.anzahl === 0 ? "rgba(255,255,255,0.06)" : akzent, opacity: d.anzahl === 0 ? 1 : 0.35 + (d.anzahl / max) * 0.65 }} />
              ))}
            </div>
          </div>
        ) : null;
      })()}
      {alleCodes.length > 0 && gesamtGelernt(alleCodes) > 0 && (
        <div style={{ fontSize: 12, opacity: 0.7, marginTop: 10 }}>🌍 Insgesamt <b>{gesamtGelernt(alleCodes)}</b> Wörter über alle Sprachen gelernt.</div>
      )}
      <button onClick={exportBlatt} className="wow-chip" style={{ cursor: "pointer", fontSize: 11, marginTop: 10 }} title="Gemerkte (oder erste 100) Wörter als Markdown-Lernblatt">📄 Lernblatt exportieren</button>
    </div>
  );
}
