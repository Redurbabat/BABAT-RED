import { useMemo, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { AtlasQuizRunner } from "./AtlasQuizRunner";
import { AtlasZeitQuiz } from "./AtlasZeitQuiz";
import { AtlasDuell } from "./AtlasDuell";
import { AtlasUmriss } from "./AtlasUmriss";
import { alleLaender, baueFehlerQuiz, baueLaenderQuiz, laenderNachKontinent, leseWelt, loescheFehler, merkeFehler, speichereQuizErgebnis, type QuizArt } from "../services/WeltService";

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
  const [duell, setDuell] = useState(false);
  const [fehlerModus, setFehlerModus] = useState(false);
  const [runId, setRunId] = useState(0); // erzwingt frischen Runner bei „Neues Quiz"
  const kontinente = useMemo(() => Object.keys(laenderNachKontinent()).sort(), []);
  // Fehler-Quiz nur bei „Neues Quiz"/Moduswechsel (runId) neu bauen — NICHT bei jeder
  // Antwort (onAntwort ändert welt.fehler; sonst verschöben sich die Fragen mitten im Lauf).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fehlerQuiz = useMemo(() => baueFehlerQuiz(welt.fehler, 3000 + runId * 31), [runId]);
  // Fehler beim Antworten pflegen (falsch → merken, richtig → aus der Liste nehmen)
  const onAntwort = (iso3: string, korrekt: boolean) => update(korrekt ? loescheFehler(iso3) : merkeFehler(iso3));

  const pool = useMemo(() => (kontinent === "alle" ? alleLaender() : alleLaender().filter((l) => l.kontinent === kontinent)), [kontinent]);
  // seed variiert je Start (runId), bleibt aber innerhalb eines Laufs stabil
  const quiz = useMemo(() => baueLaenderQuiz(laenge, pool, 1000 + runId * 97 + laenge, art === "gemischt" ? undefined : art), [pool, laenge, runId, art]);
  // Zeit-Modus braucht viele Fragen (60 s) — grosser Pool, gleiche Determinismus-Logik
  const zeitQuiz = useMemo(() => baueLaenderQuiz(50, pool, 5000 + runId * 97, art === "gemischt" ? undefined : art), [pool, runId, art]);
  // Duell: gerade Fragenzahl (jeder Spieler gleich oft dran)
  const duellQuiz = useMemo(() => baueLaenderQuiz(10, pool, 7000 + runId * 53, art === "gemischt" ? undefined : art), [pool, runId, art]);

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
          <button className={`atlas-chip${zeit ? " active" : ""}`} aria-pressed={zeit} disabled={fehlerModus || duell} data-e2e="atlas-zeit-modus" onClick={() => { setZeit((z) => !z); setRunId((r) => r + 1); }}>⏱️ Zeit-Modus</button>
          <button className={`atlas-chip${duell ? " active" : ""}`} aria-pressed={duell} disabled={fehlerModus || zeit} data-e2e="atlas-duell-modus" onClick={() => { setDuell((d) => !d); setRunId((r) => r + 1); }}>👥 Duell</button>
          {welt.fehler.length > 0 && (
            <button className={`atlas-chip${fehlerModus ? " active" : ""}`} aria-pressed={fehlerModus} data-e2e="atlas-fehler-modus" onClick={() => { setFehlerModus((f) => !f); setZeit(false); setRunId((r) => r + 1); }}>❌ Fehler üben ({welt.fehler.length})</button>
          )}
          <button className="red-btn" data-e2e="atlas-weltquiz-neu" onClick={() => setRunId((r) => r + 1)}>🔄 Neues Quiz</button>
        </div>
        <div className="atlas-land-nachbarn" style={{ marginTop: 8 }}>
          {ARTEN.map((a) => (
            <button key={a.id} className={`atlas-chip${art === a.id ? " active" : ""}`} onClick={() => { setArt(a.id); setRunId((r) => r + 1); }} data-e2e={`atlas-art-${a.id}`}>{a.label}</button>
          ))}
        </div>
      </div>

      {duell ? (
        <AtlasDuell key={"duell-" + runId} quiz={duellQuiz} />
      ) : fehlerModus ? (
        fehlerQuiz.length > 0 ? (
          <AtlasQuizRunner
            key={"fehler-" + runId}
            quiz={fehlerQuiz}
            onAntwort={onAntwort}
            onFertig={(r, g) => { update(speichereQuizErgebnis("_welt", r, g)); showToast(`❌ Fehler-Übung: ${r}/${g} richtig`); }}
          />
        ) : (
          <p className="red-muted" data-e2e="atlas-fehler-leer">🎉 Keine offenen Fehler mehr — gut gemacht!</p>
        )
      ) : zeit ? (
        <AtlasZeitQuiz
          key={"zeit-" + runId + "-" + kontinent}
          quiz={zeitQuiz}
          onAntwort={onAntwort}
          onFertig={(r, g) => { if (g > 0) update(speichereQuizErgebnis("_welt", r, g)); showToast(`⏱️ Zeit-Modus: ${r}/${g} richtig`); }}
        />
      ) : (
        <AtlasQuizRunner
          key={runId + "-" + kontinent + "-" + laenge}
          quiz={quiz}
          onAntwort={onAntwort}
          onFertig={(r, g) => { update(speichereQuizErgebnis("_welt", r, g)); showToast(`Welt-Quiz: ${r}/${g} richtig`); }}
        />
      )}

      <section className="atlas-land-block">
        <AtlasUmriss />
      </section>
    </div>
  );
}
