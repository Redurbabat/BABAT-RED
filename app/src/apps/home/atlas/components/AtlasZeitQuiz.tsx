import { useEffect, useRef, useState } from "react";
import type { QuizFrage } from "../services/WeltService";

/* ============================================================
 * RED Atlas — Zeit-Modus-Quiz (AT-069): 60-Sekunden-Countdown,
 * so viele Fragen wie möglich. Fragen sind deterministisch
 * (aus WeltService), nur die Uhr läuft in Echtzeit.
 * ============================================================ */

const DAUER = 60;

export function AtlasZeitQuiz({ quiz, onFertig, onAntwort }: { quiz: QuizFrage[]; onFertig?: (richtig: number, beantwortet: number) => void; onAntwort?: (iso3: string, korrekt: boolean) => void }) {
  const [idx, setIdx] = useState(0);
  const [richtig, setRichtig] = useState(0);
  const [beantwortet, setBeantwortet] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [rest, setRest] = useState(DAUER);
  const [fertig, setFertig] = useState(false);
  const beantwortetRef = useRef(0);
  const richtigRef = useRef(0);

  useEffect(() => {
    if (fertig) return;
    const t = window.setInterval(() => {
      setRest((r) => {
        if (r <= 1) { window.clearInterval(t); beenden(); return 0; }
        return r - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fertig]);

  function beenden() {
    setFertig(true);
    onFertig?.(richtigRef.current, beantwortetRef.current);
  }

  if (quiz.length === 0) return <p className="red-muted">Zu wenig Daten für ein Quiz.</p>;

  if (fertig) {
    const quote = beantwortet ? Math.round((richtig / beantwortet) * 100) : 0;
    return (
      <div className="atlas-quiz-fertig" data-e2e="atlas-zeit-fertig">
        <p>⏱️ Zeit abgelaufen! {richtig} richtig von {beantwortet} ({quote}%)</p>
        <button className="red-btn" onClick={() => { setIdx(0); setRichtig(0); setBeantwortet(0); richtigRef.current = 0; beantwortetRef.current = 0; setPick(null); setRest(DAUER); setFertig(false); }}>Nochmal</button>
      </div>
    );
  }

  const f = quiz[idx % quiz.length];
  const antworten = (i: number) => {
    if (pick !== null) return;
    setPick(i);
    beantwortetRef.current += 1;
    setBeantwortet((b) => b + 1);
    const korrekt = i === f.richtig;
    if (korrekt) { richtigRef.current += 1; setRichtig((r) => r + 1); }
    if (f.iso3) onAntwort?.(f.iso3, korrekt);
    window.setTimeout(() => {
      if (idx + 1 >= quiz.length) { beenden(); return; }
      setIdx((x) => x + 1);
      setPick(null);
    }, 450);
  };

  return (
    <div className="atlas-quiz atlas-zeitquiz">
      <div className="atlas-zeit-kopf">
        <span className={`atlas-zeit-uhr${rest <= 10 ? " knapp" : ""}`} data-e2e="atlas-zeit-uhr">⏱️ {rest}s</span>
        <span className="red-muted">✅ {richtig} · {beantwortet} beantwortet</span>
        <button className="atlas-chip" data-e2e="atlas-zeit-stopp" onClick={beenden}>⏹ Stopp</button>
      </div>
      <div className="atlas-zeit-bar"><i style={{ width: `${(rest / DAUER) * 100}%` }} /></div>
      <p className="atlas-quiz-frage">{f.frage}</p>
      <div className="atlas-quiz-optionen">
        {f.optionen.map((o, i) => {
          const zustand = pick === null ? "" : i === f.richtig ? " richtig" : i === pick ? " falsch" : "";
          return <button key={i} className={`atlas-quiz-opt${zustand}`} onClick={() => antworten(i)} disabled={pick !== null}>{o}</button>;
        })}
      </div>
    </div>
  );
}
