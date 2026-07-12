import { useState } from "react";
import type { Konjugation, Thema, PaketWort } from "../services/SprachpaketeService";
import { ttsVerfuegbar } from "../../lexis/services/AudioService";

/* ============================================================
 * Verben- und Themen-Panels für Sprach-Pakete (aus RedSprachpakete ausgelagert,
 * REGEL 10: eine Datei = eine Aufgabe, Riesendateien splitten).
 * ============================================================ */

const miniBtn: React.CSSProperties = {
  background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 15, padding: "2px 4px", lineHeight: 1,
};

export function VerbenPanel({ konjFuer, sprechen }: { konjFuer: Konjugation[]; sprechen: (t: string) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {konjFuer.length === 0 && <div className="wow-card" style={{ padding: 16, opacity: 0.65 }}>Keine Verb-Konjugationen für diese Sprache.</div>}
      {konjFuer.map((k) => (
        <div key={k.lemma} className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
            {k.lemma}
            {ttsVerfuegbar() && <button onClick={() => sprechen(k.lemma)} style={miniBtn} aria-label="vorlesen">🔊</button>}
          </div>
          {Object.entries(k.paradigm).map(([tempus, formen]) => (
            <div key={tempus} style={{ marginBottom: 8 }}>
              <div style={{ fontSize: 11, fontWeight: 600, opacity: 0.6, textTransform: "capitalize" }}>{tempus}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 4, marginTop: 3 }}>
                {Object.entries(formen).map(([person, form]) => (
                  <div key={person} style={{ fontSize: 12.5 }}><span style={{ opacity: 0.55 }}>{person}</span> <b>{form}</b></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export function ThemenPanel({ themenFuer, code, sprechen, merk, umschaltenMerk, onQuiz, onKarten }: {
  themenFuer: Thema[]; code: string; sprechen: (t: string) => void; merk: string[]; umschaltenMerk: (w: string) => void;
  onQuiz?: (w: PaketWort[]) => void; onKarten?: (w: PaketWort[]) => void;
}) {
  const [offen, setOffen] = useState<string | null>(null);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {themenFuer.length === 0 && <div className="wow-card" style={{ padding: 16, opacity: 0.65 }}>Keine Themen für diese Sprache.</div>}
      {themenFuer.map((t) => {
        const woerter = t.woerter[code] ?? [];
        const auf = offen === t.key;
        return (
          <div key={t.key} className="wow-card" style={{ padding: 12 }}>
            <button onClick={() => setOffen(auf ? null : t.key)}
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 600, fontSize: 14, textAlign: "left", width: "100%", display: "flex", justifyContent: "space-between" }}>
              <span>{auf ? "▾" : "▸"} {t.titel}</span><span style={{ opacity: 0.5, fontSize: 12 }}>{woerter.length}</span>
            </button>
            {auf && (
              <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 4 }}>
                {(onQuiz || onKarten) && woerter.length >= 4 && (
                  <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
                    {onKarten && <button className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }} onClick={() => onKarten(woerter)}>🃏 Karten</button>}
                    {onQuiz && <button className="wow-chip" style={{ cursor: "pointer", fontSize: 12 }} onClick={() => onQuiz(woerter)}>🎯 Quiz</button>}
                  </div>
                )}
                {woerter.map((w, i) => (
                  <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <b style={{ minWidth: 80 }}>{w.w}</b>
                    <span style={{ flex: 1, fontSize: 13 }}>{w.ue.join(", ")}</span>
                    {ttsVerfuegbar() && <button onClick={() => sprechen(w.w)} style={miniBtn} aria-label="vorlesen">🔊</button>}
                    <button onClick={() => umschaltenMerk(w.w)} style={{ ...miniBtn, color: merk.includes(w.w) ? "#eab308" : undefined }} aria-label="Merken">{merk.includes(w.w) ? "★" : "☆"}</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
