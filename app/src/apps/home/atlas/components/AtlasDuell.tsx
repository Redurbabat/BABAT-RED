import { useState } from "react";
import type { QuizFrage } from "../services/WeltService";

/* ============================================================
 * RED Atlas — Duell / Familien-Quiz (AT-068): Pass-and-Play für
 * zwei Spieler am selben Gerät. Beide beantworten abwechselnd
 * die gleiche (deterministische) Fragenreihe; wer mehr richtig
 * hat, gewinnt. Kein Speicher, keine Netzverbindung.
 * ============================================================ */

export function AtlasDuell({ quiz }: { quiz: QuizFrage[] }) {
  const [idx, setIdx] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [punkte, setPunkte] = useState<[number, number]>([0, 0]);

  if (quiz.length < 2) return <p className="red-muted">Zu wenig Daten für ein Duell.</p>;

  const runde = Math.floor(idx / 2); // gleiche Frage für beide Spieler? nein: abwechselnd
  const spieler = idx % 2; // 0 = Spieler 1, 1 = Spieler 2
  const fertig = idx >= quiz.length;

  if (fertig) {
    const [a, b] = punkte;
    const sieger = a === b ? "Unentschieden 🤝" : a > b ? "🏆 Spieler 1 gewinnt!" : "🏆 Spieler 2 gewinnt!";
    return (
      <div className="atlas-quiz-fertig" data-e2e="atlas-duell-fertig">
        <p>{sieger}</p>
        <p className="red-muted">Spieler 1: {a} · Spieler 2: {b}</p>
        <button className="red-btn" onClick={() => { setIdx(0); setPick(null); setPunkte([0, 0]); }}>Nochmal</button>
      </div>
    );
  }

  const f = quiz[idx];
  const antworten = (i: number) => {
    if (pick !== null) return;
    setPick(i);
    if (i === f.richtig) setPunkte((p) => (spieler === 0 ? [p[0] + 1, p[1]] : [p[0], p[1] + 1]));
  };
  const weiter = () => { setIdx((x) => x + 1); setPick(null); };

  return (
    <div className="atlas-quiz atlas-duell" data-spieler={spieler + 1}>
      <div className="atlas-duell-kopf">
        <span className={`atlas-duell-p${spieler === 0 ? " dran" : ""}`}>👤 Spieler 1: {punkte[0]}</span>
        <span className="red-muted">Runde {runde + 1}</span>
        <span className={`atlas-duell-p${spieler === 1 ? " dran" : ""}`}>👤 Spieler 2: {punkte[1]}</span>
      </div>
      <p className="atlas-duell-dran" data-e2e="atlas-duell-dran">🎮 Spieler {spieler + 1} ist dran</p>
      <p className="atlas-quiz-frage">{f.frage}</p>
      <div className="atlas-quiz-optionen">
        {f.optionen.map((o, i) => {
          const zustand = pick === null ? "" : i === f.richtig ? " richtig" : i === pick ? " falsch" : "";
          return <button key={i} className={`atlas-quiz-opt${zustand}`} onClick={() => antworten(i)} disabled={pick !== null}>{o}</button>;
        })}
      </div>
      {pick !== null && <button className="red-btn" data-e2e="atlas-duell-weiter" onClick={weiter}>{idx + 1 >= quiz.length ? "Ergebnis" : "Weiter →"}</button>}
    </div>
  );
}
