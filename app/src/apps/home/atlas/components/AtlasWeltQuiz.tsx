import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { AtlasQuizRunner } from "./AtlasQuizRunner";
import { AtlasZeitQuiz } from "./AtlasZeitQuiz";
import { AtlasUmriss } from "./AtlasUmriss";
import { alleLaender, baueLaenderQuiz, laenderNachKontinent, leseWelt, speichereQuizErgebnis, type QuizArt } from "../services/WeltService";

const ARTEN: { id: QuizArt | "gemischt"; label: string }[] = [
  { id: "gemischt", label: "🎲 Gemischt" },
  { id: "hauptstadt", label: "🏛️ Hauptstädte" },
  { id: "landZuHauptstadt", label: "🗺️ Länder" },
  { id: "flagge", label: "🚩 Flaggen" },
  { id: "kontinent", label: "🌍 Kontinente" },
];

/* ============================================================
 * RED Atlas — Welt-Quiz (über ALLE Länder, optional je Kontinent).
 * Nutzt den gemeinsamen AtlasQuizRunner + deterministische Fragen.
 * ============================================================ */

export function AtlasWeltQuiz({ showToast }: { showToast: (msg: string) => void }) {
  const [db, update] = useDB();
  const welt = leseWelt(db);
  const [kontinent, setKontinent] = useState<string>("alle");
  const [laenge, setLaenge] = useState(10);
  const [art, setArt] = useState<QuizArt | "gemischt">("gemischt");
  const [zeit, setZeit] = useState(false);
  const [runId, setRunId] = useState(0); // erzwingt frischen Runner bei „Neues Quiz"
  const kontinente = useMemo(() => Object.keys(laenderNachKontinent()).sort(), []);

  const pool = useMemo(() => (kontinent === "alle" ? alleLaender() : alleLaender().filter((l) => l.kontinent === kontinent)), [kontinent]);
  // seed variiert je Start (runId), bleibt aber innerhalb eines Laufs stabil
  const quiz = useMemo(() => baueLaenderQuiz(laenge, pool, 1000 + runId * 97 + laenge, art === "gemischt" ? undefined : art), [pool, laenge, runId, art]);
  // Zeit-Modus braucht viele Fragen (60 s) — grosser Pool, gleiche Determinismus-Logik
  const zeitQuiz = useMemo(() => baueLaenderQuiz(50, pool, 5000 + runId * 97, art === "gemischt" ? undefined : art), [pool, runId, art]);

  const gesamtRichtig = Object.values(welt.quiz).reduce((n, q) => n + q.richtig, 0);

  return (
    <div className="atlas-weltquiz">
      <div className="atlas-land-kopf">
        <h2 className="atlas-land-name">🎓 Welt-Quiz</h2>
        <span className="red-muted">insgesamt {gesamtRichtig} richtig · {welt.badges.length} Abzeichen</span>
      </div>

      <div className="atlas-weltquiz-filter">
        <div className="atlas-land-nachbarn">
          <button className={`atlas-chip${kontinent === "alle" ? " active" : ""}`} onClick={() => { setKontinent("alle"); setRunId((r) => r + 1); }}>🌍 Alle</button>
          {kontinente.map((k) => (
            <button key={k} className={`atlas-chip${kontinent === k ? " active" : ""}`} onClick={() => { setKontinent(k); setRunId((r) => r + 1); }}>{k}</button>
          ))}
        </div>
        <div className="atlas-land-nachbarn" style={{ marginTop: 8 }}>
          {[5, 10, 20].map((n) => (
            <button key={n} className={`atlas-chip${!zeit && laenge === n ? " active" : ""}`} disabled={zeit} onClick={() => { setLaenge(n); setRunId((r) => r + 1); }}>{n} Fragen</button>
          ))}
          <button className={`atlas-chip${zeit ? " active" : ""}`} aria-pressed={zeit} data-e2e="atlas-zeit-modus" onClick={() => { setZeit((z) => !z); setRunId((r) => r + 1); }}>⏱️ Zeit-Modus</button>
          <button className="red-btn" data-e2e="atlas-weltquiz-neu" onClick={() => setRunId((r) => r + 1)}>🔄 Neues Quiz</button>
        </div>
        <div className="atlas-land-nachbarn" style={{ marginTop: 8 }}>
          {ARTEN.map((a) => (
            <button key={a.id} className={`atlas-chip${art === a.id ? " active" : ""}`} onClick={() => { setArt(a.id); setRunId((r) => r + 1); }} data-e2e={`atlas-art-${a.id}`}>{a.label}</button>
          ))}
        </div>
      </div>

      {zeit ? (
        <AtlasZeitQuiz
          key={"zeit-" + runId + "-" + kontinent}
          quiz={zeitQuiz}
          onFertig={(r, g) => { if (g > 0) update(speichereQuizErgebnis("_welt", r, g)); showToast(`⏱️ Zeit-Modus: ${r}/${g} richtig`); }}
        />
      ) : (
        <AtlasQuizRunner
          key={runId + "-" + kontinent + "-" + laenge}
          quiz={quiz}
          onFertig={(r, g) => { update(speichereQuizErgebnis("_welt", r, g)); showToast(`Welt-Quiz: ${r}/${g} richtig`); }}
        />
      )}

      <section className="atlas-land-block">
        <AtlasUmriss />
      </section>
    </div>
  );
}
