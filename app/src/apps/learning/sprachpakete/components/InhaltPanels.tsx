import { useMemo, useState } from "react";
import type { Konjugation, Thema, PaketWort } from "../services/SprachpaketeService";
import { ttsVerfuegbar } from "../../lexis/services/AudioService";
import { baueLueckentext, gelerntSet, themaFortschritt } from "../services/LernwerkzeugService";
import { themenUebersicht } from "../services/WortschatzAnalyse";

/* ============================================================
 * Verben- und Themen-Panels für Sprach-Pakete (aus RedSprachpakete ausgelagert,
 * REGEL 10: eine Datei = eine Aufgabe, Riesendateien splitten).
 * ============================================================ */

const miniBtn: React.CSSProperties = {
  background: "none", border: "none", color: "inherit", cursor: "pointer", fontSize: 15, padding: "2px 4px", lineHeight: 1,
};

/** Konjugations-Drill: eine zufällige Form abfragen, aufdecken, nächste. */
function VerbDrill({ konjFuer }: { konjFuer: Konjugation[] }) {
  const karten = useMemo(() => {
    const out: { lemma: string; tempus: string; person: string; form: string }[] = [];
    for (const k of konjFuer) {
      for (const [tempus, formen] of Object.entries(k.paradigm)) {
        for (const [person, form] of Object.entries(formen)) {
          if (form && form.length > 1) out.push({ lemma: k.lemma, tempus, person, form });
        }
      }
    }
    return out;
  }, [konjFuer]);
  const [i, setI] = useState(0);
  const [offen, setOffen] = useState(false);
  if (karten.length < 4) return null;
  const k = karten[i % karten.length];
  const weiter = () => { setOffen(false); setI(() => Math.floor(Math.random() * karten.length)); };
  return (
    <div className="wow-card" style={{ padding: 16, marginBottom: 4 }} data-e2e="verb-drill">
      <div style={{ fontSize: 12, fontWeight: 700, opacity: 0.6, marginBottom: 8 }}>🎯 KONJUGATIONS-DRILL</div>
      <div style={{ textAlign: "center", padding: "6px 0" }}>
        <div style={{ fontSize: 13, opacity: 0.7 }}><b>{k.lemma}</b> · <span style={{ textTransform: "capitalize" }}>{k.tempus}</span> · {k.person}</div>
        <div style={{ fontSize: 26, fontWeight: 800, margin: "8px 0", color: offen ? "var(--red-ink-gut)" : "inherit", letterSpacing: offen ? 0 : 2 }}>
          {offen ? k.form : baueLueckentext(k.form).maske}
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
          {!offen
            ? <button className="wow-btn" style={{ fontSize: 13, padding: "7px 18px" }} onClick={() => setOffen(true)} data-e2e="drill-aufdecken">Aufdecken</button>
            : <button className="wow-btn" style={{ fontSize: 13, padding: "7px 18px" }} onClick={weiter} data-e2e="drill-weiter">Nächste →</button>}
        </div>
      </div>
    </div>
  );
}

export function VerbenPanel({ konjFuer, sprechen }: { konjFuer: Konjugation[]; sprechen: (t: string) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {konjFuer.length === 0 && <div className="wow-card" style={{ padding: 16, opacity: 0.65 }}>Keine Verb-Konjugationen für diese Sprache.</div>}
      {konjFuer.length > 0 && <VerbDrill konjFuer={konjFuer} />}
      {konjFuer.map((k) => (
        <div key={k.lemma} className="wow-card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 700, marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
            {k.lemma}
            {ttsVerfuegbar() && <button onClick={() => sprechen(k.lemma)} style={miniBtn} aria-label="vorlesen" title="vorlesen">🔊</button>}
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
  const gelernt = gelerntSet(code);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {themenFuer.length === 0 && <div className="wow-card" style={{ padding: 16, opacity: 0.65 }}>Keine Themen für diese Sprache.</div>}
      {themenFuer.length > 0 && (() => {
        const u = themenUebersicht(themenFuer, code, gelernt);
        return (
          <div className="wow-card" style={{ padding: "8px 12px", display: "flex", flexWrap: "wrap", gap: 12, fontSize: 12, opacity: 0.85 }} data-e2e="themen-uebersicht">
            <span>🗂 {u.abgeschlossen}/{u.anzahl} Themen fertig</span>
            <span>✓ {u.gelernteWoerter}/{u.gesamtWoerter} Wörter ({u.prozent}%)</span>
            {u.schwaechstes && <span style={{ opacity: 0.7 }}>Schwächstes: {u.schwaechstes.titel} ({u.schwaechstes.prozent}%)</span>}
          </div>
        );
      })()}
      {themenFuer.map((t) => {
        const woerter = t.woerter[code] ?? [];
        const auf = offen === t.key;
        const prozent = Math.round(themaFortschritt(woerter, gelernt) * 100);
        return (
          <div key={t.key} className="wow-card" style={{ padding: 12 }}>
            <button onClick={() => setOffen(auf ? null : t.key)} aria-expanded={auf}
              style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", fontWeight: 600, fontSize: 14, textAlign: "left", width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <span>{auf ? "▾" : "▸"} {t.titel}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {prozent > 0 && <span style={{ fontSize: 10, opacity: 0.6, color: prozent === 100 ? "var(--red-ink-gut)" : undefined }}>{prozent}%</span>}
                <span style={{ opacity: 0.5, fontSize: 12 }}>{woerter.length}</span>
              </span>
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
                    {ttsVerfuegbar() && <button onClick={() => sprechen(w.w)} style={miniBtn} aria-label="vorlesen" title="vorlesen">🔊</button>}
                    <button onClick={() => umschaltenMerk(w.w)} style={{ ...miniBtn, color: merk.includes(w.w) ? "#eab308" : undefined }} aria-label="Merken" title="Merken">{merk.includes(w.w) ? "★" : "☆"}</button>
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
