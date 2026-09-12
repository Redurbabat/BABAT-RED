import { useState } from "react";
import { useDB } from "../../../../../hooks/useDB";
import { EL_THEMEN } from "../../data/elektrikerData";
import { ELEKTRO_QUIZ } from "../../data/elektroQuiz";
import { themaDone, merkeFehler, fuegeThemaKartenHinzu, neueThemaKarten } from "../../services/ElektrikerService";

/* ============================================================
 * 🎓 Themen-Quiz (Nachtschicht Block 3) — 10 echte MC-Fragen pro Thema.
 * ≥ 7/10 richtig ⇒ Thema zählt als absolviert (themaDone) — damit wird
 * „Elektrotechnik X/14" real erspielbar. Falsche Antworten fließen ins
 * bestehende Schwachstellen-Training (merkeFehler); die Fragen lassen
 * sich zusätzlich als SM-2-Lernkarten übernehmen (duplikatsicher).
 * ============================================================ */

const BESTEHENSGRENZE = 7;

export function ThemenQuiz({ themaId, showToast, onZurueck }: {
  themaId: string;
  showToast: (m: string) => void;
  onZurueck: () => void;
}) {
  const [db, update] = useDB();
  const thema = EL_THEMEN.find((t) => t.id === themaId);
  const fragen = ELEKTRO_QUIZ[themaId] ?? [];
  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [richtig, setRichtig] = useState(0);
  const [fertig, setFertig] = useState(false);

  if (!thema || fragen.length === 0) {
    return (
      <div>
        <button onClick={onZurueck}>← Zurück</button>
        <p style={{ opacity: 0.7, padding: 12 }}>Für dieses Thema gibt es (noch) kein 10-Fragen-Quiz.</p>
      </div>
    );
  }

  const f = fragen[idx];

  const antworte = (i: number) => {
    if (gewaehlt !== null) return;
    setGewaehlt(i);
    if (i === f.richtig) setRichtig((r) => r + 1);
    else update(merkeFehler(thema.titel, f.frage));
  };

  const weiter = () => {
    setGewaehlt(null);
    if (idx + 1 >= fragen.length) {
      setFertig(true);
      const score = richtig; // letzter Stand ist beim Klick schon gezählt
      if (score >= BESTEHENSGRENZE) {
        update(themaDone(themaId));
        showToast(`🎉 Thema „${thema.titel}" absolviert (${score}/${fragen.length})!`);
      }
    } else {
      setIdx((i) => i + 1);
    }
  };

  if (fertig) {
    const bestanden = richtig >= BESTEHENSGRENZE;
    const neueKarten = neueThemaKarten(db, themaId).length;
    return (
      <div className="wow-card" style={{ padding: 20, textAlign: "center" }} data-e2e="themenquiz-fertig">
        <div style={{ fontSize: 40 }}>{bestanden ? "🏆" : "💪"}</div>
        <h3 style={{ margin: "6px 0" }}>{richtig}/{fragen.length} richtig</h3>
        <p style={{ fontSize: 13.5, opacity: 0.75, margin: "0 0 12px" }}>
          {bestanden
            ? `Bestanden — „${thema.titel}" zählt jetzt zu deinem Fortschritt.`
            : `Für die Absolvierung brauchst du ${BESTEHENSGRENZE}/${fragen.length}. Die falschen Fragen landen im Schwachstellen-Training.`}
        </p>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="wow-btn" onClick={() => { setIdx(0); setRichtig(0); setFertig(false); setGewaehlt(null); }}>🔁 Nochmal</button>
          {neueKarten > 0 && (
            <button className="wow-btn" onClick={() => { update(fuegeThemaKartenHinzu(themaId)); showToast(`🃏 ${neueKarten} Karten übernommen — ab jetzt in der SM-2-Wiederholung.`); }}>
              🃏 Als Lernkarten üben ({neueKarten})
            </button>
          )}
          <button className="wow-btn primary" onClick={onZurueck}>Zum Thema</button>
        </div>
      </div>
    );
  }

  return (
    <div data-e2e="themenquiz">
      <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 10 }}>
        <button onClick={onZurueck}>← Abbrechen</button>
        <strong style={{ flex: 1 }}>{thema.ico} {thema.titel} — Quiz</strong>
        <span style={{ fontSize: 12, opacity: 0.65 }}>Frage {idx + 1}/{fragen.length} · ✅ {richtig}</span>
      </div>
      <div className="wow-card" style={{ padding: 16 }}>
        <div style={{ fontWeight: 650, marginBottom: 12 }}>{f.frage}</div>
        <div style={{ display: "grid", gap: 8 }}>
          {f.antworten.map((a, i) => {
            const istRichtig = i === f.richtig;
            const stil = gewaehlt === null ? {}
              : istRichtig ? { borderColor: "#4ade80", color: "#4ade80" }
                : i === gewaehlt ? { borderColor: "#f87171", color: "var(--red-ink-schlecht)" } : { opacity: 0.5 };
            return (
              <button key={i} onClick={() => antworte(i)} disabled={gewaehlt !== null}
                style={{ textAlign: "left", padding: "10px 12px", ...stil }}>
                {gewaehlt !== null && istRichtig ? "✓ " : ""}{a}
              </button>
            );
          })}
        </div>
        {gewaehlt !== null && (
          <div style={{ marginTop: 12, fontSize: 13.5 }}>
            <span style={{ color: gewaehlt === f.richtig ? "#4ade80" : "var(--red-ink-schlecht)", fontWeight: 600 }}>
              {gewaehlt === f.richtig ? "✅ Richtig! " : "❌ Falsch. "}
            </span>
            {f.erkl}
            <div style={{ marginTop: 10 }}>
              <button className="wow-btn primary" onClick={weiter} data-e2e="quiz-weiter">
                {idx + 1 >= fragen.length ? "Ergebnis →" : "Weiter →"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
