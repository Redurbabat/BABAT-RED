import { useState } from "react";
import type { QuizFrage } from "../services/WeltService";

/* ============================================================
 * RED Atlas — gemeinsamer Quiz-Runner (EINE Quelle).
 * Wird von der Land-Detailseite (Land-Quiz) und vom Welt-Quiz
 * genutzt. Deterministische Fragen kommen von WeltService.
 * ============================================================ */

export function AtlasQuizRunner({ quiz, onFertig, onAntwort }: { quiz: QuizFrage[]; onFertig?: (richtig: number, gesamt: number) => void; onAntwort?: (iso3: string, korrekt: boolean) => void }) {
  const [idx, setIdx] = useState(0);
  const [gewaehlt, setGewaehlt] = useState<number | null>(null);
  const [richtig, setRichtig] = useState(0);
  const [fertig, setFertig] = useState(false);

  if (quiz.length === 0) return <p className="red-muted">Zu wenig Daten für ein Quiz.</p>;
  if (fertig) {
    const quote = Math.round((richtig / quiz.length) * 100);
    return (
      <div className="atlas-quiz-fertig" data-e2e="atlas-quiz-fertig">
        <p>{quote >= 80 ? "🏆" : quote >= 50 ? "👍" : "📚"} {richtig}/{quiz.length} richtig ({quote}%)</p>
        <button className="red-btn" onClick={() => { setIdx(0); setGewaehlt(null); setRichtig(0); setFertig(false); }}>Nochmal</button>
      </div>
    );
  }

  const f = quiz[idx];
  const antworten = (i: number) => {
    if (gewaehlt !== null) return;
    setGewaehlt(i);
    const korrekt = i === f.richtig;
    if (korrekt) setRichtig((r) => r + 1);
    if (f.iso3) onAntwort?.(f.iso3, korrekt);
  };
  const weiter = () => {
    if (idx + 1 >= quiz.length) { onFertig?.(richtig, quiz.length); setFertig(true); }
    else { setIdx((x) => x + 1); setGewaehlt(null); }
  };

  return (
    <div className="atlas-quiz">
      <p className="atlas-quiz-frage">{f.frage}</p>
      <div className="atlas-quiz-optionen">
        {f.optionen.map((o, i) => {
          const zustand = gewaehlt === null ? "" : i === f.richtig ? " richtig" : i === gewaehlt ? " falsch" : "";
          return <button key={i} className={`atlas-quiz-opt${zustand}`} onClick={() => antworten(i)} disabled={gewaehlt !== null}>{o}</button>;
        })}
      </div>
      {gewaehlt !== null && <button className="red-btn" data-e2e="atlas-quiz-weiter" onClick={weiter}>{idx + 1 >= quiz.length ? "Fertig" : "Weiter →"}</button>}
      <p className="red-muted atlas-quiz-fortschritt">Frage {idx + 1} / {quiz.length} · {richtig} richtig</p>
    </div>
  );
}
