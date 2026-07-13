import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { baueLaenderQuiz, speichereQuizErgebnis } from "../services/WeltService";

/* ============================================================
 * RED Atlas — Länder-Prüfung (AT-067): formales Prüfungsformat.
 * 20 gemischte Fragen, KEINE Zwischen-Rückmeldung (erst am Ende),
 * Bestehensgrenze 70 %. Klar als Übung gekennzeichnet — keine
 * offizielle Zertifizierung. Deterministisch (seed-PRNG).
 * ============================================================ */

const LAENGE = 20;
const BESTEHEN = 70;

export function AtlasPruefung({ showToast }: { showToast: (msg: string) => void }) {
  const [, update] = useDB();
  const [runId, setRunId] = useState(0);
  const quiz = useMemo(() => baueLaenderQuiz(LAENGE, undefined, 9000 + runId * 41), [runId]);
  const [idx, setIdx] = useState(0);
  const [antworten, setAntworten] = useState<number[]>([]);
  const [fertig, setFertig] = useState(false);

  const neu = () => { setRunId((r) => r + 1); setIdx(0); setAntworten([]); setFertig(false); };

  if (quiz.length === 0) return <p className="red-muted">Zu wenig Daten für eine Prüfung.</p>;

  if (fertig) {
    const richtig = antworten.filter((a, i) => a === quiz[i].richtig).length;
    const prozent = Math.round((richtig / quiz.length) * 100);
    const bestanden = prozent >= BESTEHEN;
    return (
      <div className="atlas-pruefung" data-e2e="atlas-pruefung-fertig">
        <h2 className="atlas-land-name">🎓 Prüfungs-Ergebnis</h2>
        <div className={`atlas-pruef-ergebnis${bestanden ? " bestanden" : ""}`}>
          <span className="atlas-pruef-prozent">{prozent}%</span>
          <span>{richtig}/{quiz.length} richtig</span>
        </div>
        <p className={bestanden ? "atlas-region-fertig" : "red-muted"} style={{ fontWeight: 700 }}>
          {bestanden ? "✅ Bestanden — Weltbürger-Diplom! 🎓" : `❌ Nicht bestanden (ab ${BESTEHEN}% bestehst du).`}
        </p>
        <p className="red-muted" style={{ fontSize: 12 }}>Übungs-Prüfung — keine offizielle Zertifizierung.</p>
        <button className="red-btn" data-e2e="atlas-pruef-neu" onClick={neu}>🔄 Neue Prüfung</button>
      </div>
    );
  }

  const f = quiz[idx];
  const waehle = (i: number) => {
    const naechste = [...antworten, i];
    if (idx + 1 >= quiz.length) {
      setAntworten(naechste);
      const richtig = naechste.filter((a, k) => a === quiz[k].richtig).length;
      update(speichereQuizErgebnis("_pruefung", richtig, quiz.length));
      showToast(`🎓 Prüfung fertig: ${richtig}/${quiz.length}`);
      setFertig(true);
    } else {
      setAntworten(naechste);
      setIdx((x) => x + 1);
    }
  };

  return (
    <div className="atlas-pruefung">
      <div className="atlas-land-kopf">
        <h2 className="atlas-land-name">🎓 Länder-Prüfung</h2>
        <span className="red-muted">Frage {idx + 1} / {quiz.length}</span>
      </div>
      <div className="atlas-zeit-bar" aria-hidden="true"><i style={{ width: `${((idx) / quiz.length) * 100}%` }} /></div>
      <p className="atlas-quiz-frage">{f.frage}</p>
      <div className="atlas-quiz-optionen">
        {f.optionen.map((o, i) => (
          <button key={i} className="atlas-quiz-opt" data-e2e="atlas-pruef-opt" onClick={() => waehle(i)}>{o}</button>
        ))}
      </div>
      <p className="red-muted" style={{ fontSize: 12, marginTop: 10 }}>Kein Zwischen-Feedback — das Ergebnis siehst du am Ende. Bestehen ab {BESTEHEN}%.</p>
    </div>
  );
}
