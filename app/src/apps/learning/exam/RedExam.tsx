import { useEffect, useMemo, useState } from "react";
import { useDB } from "../../../hooks/useDB";
import type { TabId } from "../../../app/redOsSpaces";
import { AuroraBackground } from "../../../components/wow/AuroraBackground";
import { GlowRing } from "../../../components/wow/WowBits";
import { speichereQuizErgebnis } from "../lernen/services/LernenService";
import { leseRedOs } from "../../brain/wissen/services/WissenService";
import { fmtDate } from "../../../utils/date";
import {
  buildExamBlueprint,
  evaluateExamAnswer,
  summarizeExam,
  type ExamBlueprint,
  type ExamEvaluation,
} from "./ExamService";
import { examVerlaufFuer, examProzent, examTrend, examBestwert } from "./ExamAnalyse";
import { schwaechsteFragen, skillVerteilung, haeufigeLuecken, wiederholungsBlueprint } from "./ExamReview";
import { ExamExportButtons } from "./ExamExportButtons";

export function RedExam({
  showToast,
  onNavigate,
}: {
  showToast: (msg: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const [db, update] = useDB();
  const faecher = db.faecher || [];
  const [fachId, setFachId] = useState(faecher[0]?.id || "");
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluations, setEvaluations] = useState<Record<string, ExamEvaluation>>({});
  const [mitZeit, setMitZeit] = useState(true);
  const [remaining, setRemaining] = useState<number | null>(null); // Sekunden; null = ohne Limit
  const [wiederholung, setWiederholung] = useState<ExamBlueprint | null>(null); // Repeat-Modus: nur schwache Fragen

  const baseBlueprint = useMemo(() => buildExamBlueprint(db, fachId), [db, fachId]);
  const blueprint = wiederholung ?? baseBlueprint;
  // Vergangene Mock Exams dieses Fachs (aus den gespeicherten Quiz-Ergebnissen).
  const examAlle = useMemo(() => examVerlaufFuer(leseRedOs(db).quizVerlauf || [], blueprint.fachId), [db, blueprint.fachId]);
  const examVerlauf = examAlle.slice(0, 5);
  const examTr = examTrend(examAlle);
  const examBest = examBestwert(examAlle);
  const current = blueprint.questions[index];
  const resultList = blueprint.questions.map((question) => evaluations[question.id]).filter(Boolean);
  const summary = summarizeExam(resultList);
  const isComplete = blueprint.questions.length > 0 && resultList.length === blueprint.questions.length;
  // Reine Ableitung dieser Session (kein neuer Speicher): Skill-Bilanz + schwache Fragen.
  const skills = skillVerteilung(blueprint.questions, evaluations);
  const schwach = schwaechsteFragen(blueprint.questions, evaluations);
  const luecken = haeufigeLuecken(resultList);

  const answer = current ? answers[current.id] || "" : "";
  const timeUp = remaining === 0;
  const ohneLimit = remaining === null;

  // Live-Countdown im Prüfungsmodus (#25): tickt jede Sekunde, stoppt bei 0 / Ende.
  useEffect(() => {
    if (!started || ohneLimit || timeUp || isComplete) return;
    const t = setInterval(() => setRemaining((r) => (r === null || r <= 0 ? r : r - 1)), 1000);
    return () => clearInterval(t);
  }, [started, isComplete, ohneLimit, timeUp]);

  const fmtZeit = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const start = () => {
    setStarted(true);
    setRemaining(mitZeit ? blueprint.minutes * 60 : null);
  };

  const evaluateCurrent = () => {
    if (!current) return;
    const evaluation = evaluateExamAnswer(answer, current.expected);
    setEvaluations((prev) => ({ ...prev, [current.id]: evaluation }));
    if (evaluation.score >= 70) showToast("Antwort bewertet: solide.");
    else showToast("Antwort bewertet: bitte nacharbeiten.");
  };

  const saveAttempt = () => {
    if (!isComplete) return;
    const richtig = Math.round((summary.average / 100) * blueprint.questions.length);
    update(speichereQuizErgebnis(`exam:${blueprint.fachId || "alle"}`, richtig, blueprint.questions.length));
    showToast(`Mock Exam gespeichert: ${summary.average}%.`);
  };

  const reset = () => {
    setStarted(false);
    setIndex(0);
    setAnswers({});
    setEvaluations({});
    setRemaining(null);
    setWiederholung(null);
  };

  // Repeat-Modus: nur die schwach beantworteten Fragen dieses Versuchs erneut.
  const startWiederholung = () => {
    const wdh = wiederholungsBlueprint(blueprint, evaluations);
    if (!wdh.questions.length) return;
    setWiederholung(wdh);
    setAnswers({});
    setEvaluations({});
    setIndex(0);
    setStarted(true);
    setRemaining(mitZeit ? wdh.minutes * 60 : null);
    showToast(`Wiederholung: ${wdh.questions.length} schwache Frage${wdh.questions.length === 1 ? "" : "n"}.`);
  };

  if (!blueprint.questions.length) {
    return (
      <div className="wow-view">
        <AuroraBackground accent="#8fa5ae" />
        <section className="wow-hero wow-scene">
          <div className="wow-hero-copy">
            <p className="wow-hero-eyebrow">RED Exam</p>
            <h1>Mock Exams brauchen Material.</h1>
            <p>Lege zuerst Karteikarten oder strukturierte Notizen an. RED Exam nutzt deine echten Lerninhalte, keine erfundenen Pruefungen.</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
              <button className="wow-btn primary" onClick={() => onNavigate("flashcards")}>Karteikarten</button>
              <button className="wow-btn" onClick={() => onNavigate("wissen")}>Notizen</button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="wow-view">
      <AuroraBackground accent={summary.passed ? "#37b24d" : "#8fa5ae"} />
      <section className="wow-hero wow-scene">
        <div className="wow-hero-copy">
          <p className="wow-hero-eyebrow">RED Exam</p>
          <h1>{blueprint.title}</h1>
          <p>
            Pruefungssimulation mit offenen Antworten, direkter Fehleranalyse und Note-6-Fokus.
            Alles lokal aus deinen Karten und Notizen.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            {faecher.length > 0 && (
              <select value={blueprint.fachId} onChange={(event) => { setFachId(event.target.value); reset(); }} style={{ width: "auto" }} aria-label="Fach">
                {faecher.map((fach) => <option key={fach.id} value={fach.id}>{fach.name}</option>)}
              </select>
            )}
            <label style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 13 }}>
              <input type="checkbox" checked={mitZeit} onChange={(e) => setMitZeit(e.target.checked)} disabled={started} /> mit Zeitlimit ({blueprint.minutes} min)
            </label>
            <button className="wow-btn primary" onClick={start}>Mock Exam starten</button>
            <button className="wow-btn" onClick={() => onNavigate("pruefungscoach")}>Pruefungs-Coach</button>
          </div>
        </div>
        <div className="wow-scene">
          <div className="wow-card" style={{ width: 190, minHeight: 190, display: "grid", placeItems: "center" }}>
            <GlowRing value={summary.average} size={148} color={summary.passed ? "#37b24d" : "#8fa5ae"} label={`${summary.average}%`} sub={summary.label} />
          </div>
        </div>
      </section>

      <div className="wow-grid cols-3 wow-scene" style={{ margin: "16px 0" }}>
        <div className="wow-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{blueprint.questions.length}</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Fragen</div>
        </div>
        <div className="wow-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{blueprint.minutes} min</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>empfohlene Zeit</div>
        </div>
        <div className="wow-card" style={{ padding: 14 }}>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{resultList.length}/{blueprint.questions.length}</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>bewertet</div>
        </div>
      </div>

      {!started && <ExamExportButtons blueprint={blueprint} showToast={showToast} />}

      {!started && examVerlauf.length > 0 && (
        <div className="wow-card" style={{ padding: 14, marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
            <strong style={{ fontSize: 14 }}>📊 Vergangene Mock Exams</strong>
            <span style={{ fontSize: 12.5, display: "flex", gap: 10, alignItems: "baseline" }}>
              <span style={{ opacity: 0.8 }}>🏅 Bestwert {examBest}%</span>
              {examTr && (
                <span style={{ color: examTr.richtung === "auf" ? "#3fb950" : examTr.richtung === "ab" ? "var(--red-ink-schlecht)" : "#8fa5ae", fontWeight: 600 }}>
                  {examTr.richtung === "auf" ? "▲" : examTr.richtung === "ab" ? "▼" : "▬"} {examTr.richtung === "gleich" ? "stabil" : `${examTr.delta > 0 ? "+" : ""}${examTr.delta}%`}
                </span>
              )}
            </span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5, marginTop: 8 }}>
            {examVerlauf.map((q) => {
              const pct = examProzent(q);
              return (
                <div key={q.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, padding: "5px 8px", borderRadius: 8, background: "var(--panel-2)" }}>
                  <span style={{ opacity: 0.75 }}>{fmtDate(q.datum)}</span>
                  <span style={{ fontWeight: 700, color: pct >= 70 ? "#3fb950" : pct >= 50 ? "#e0404d" : "var(--red-ink-schlecht)" }}>{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!started ? (
        <div className="wow-card" style={{ padding: 18 }}>
          <h2 style={{ marginTop: 0 }}>Pruefungsmodus</h2>
          <p style={{ color: "var(--wow-muted)", fontSize: 13 }}>
            RED Exam fragt nicht nur Multiple Choice ab. Du formulierst selbst, RED vergleicht Kernbegriffe
            mit der Musterantwort und zeigt dir Luecken. Das ist naeher an echten Pruefungen.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            {blueprint.focus.map((item) => <span key={item} className="wow-chip">{item}</span>)}
          </div>
        </div>
      ) : current ? (
        <div className="wow-card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap", marginBottom: 10, alignItems: "center" }}>
            <span className="wow-chip">{blueprint.fachName}</span>
            {remaining !== null && (
              <span className="wow-chip" style={{ fontVariantNumeric: "tabular-nums", fontWeight: 700, color: timeUp ? "#fca5a5" : remaining < 60 ? "#f59f00" : "inherit" }}>
                {timeUp ? "⏰ Zeit abgelaufen" : `⏳ ${fmtZeit(remaining)}`}
              </span>
            )}
            <span style={{ fontSize: 12, opacity: 0.62 }}>Frage {index + 1}/{blueprint.questions.length} · {current.skill} · {current.origin}</span>
          </div>
          <h2 style={{ margin: "0 0 12px" }}>{current.prompt}</h2>
          <textarea
            aria-label="Deine Antwort"
            value={answer}
            onChange={(event) => setAnswers((prev) => ({ ...prev, [current.id]: event.target.value }))}
            rows={7}
            disabled={timeUp}
            placeholder={timeUp ? "Zeit abgelaufen — bewerte deine Antworten und speichere den Versuch." : "Schreibe deine Antwort wie in einer Pruefung..."}
            style={{ width: "100%", resize: "vertical", opacity: timeUp ? 0.6 : 1 }}
          />
          {evaluations[current.id] && (
            <div role="status" className="wow-card" style={{ marginTop: 12, padding: 14, borderColor: evaluations[current.id].score >= 70 ? "#37b24d" : "#f59f00" }}>
              <strong>{evaluations[current.id].label} · {evaluations[current.id].score}%</strong>
              <p style={{ color: "var(--wow-muted)", fontSize: 13, margin: "6px 0" }}>{evaluations[current.id].feedback}</p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {evaluations[current.id].matchedTerms.slice(0, 5).map((term) => <span key={term} className="wow-chip">+ {term}</span>)}
                {evaluations[current.id].missingTerms.slice(0, 5).map((term) => <span key={term} className="wow-chip">fehlt: {term}</span>)}
              </div>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
            <button className="wow-btn primary" onClick={evaluateCurrent} disabled={timeUp && !answer.trim()}>Antwort bewerten</button>
            <button className="wow-btn" onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0}>Zurueck</button>
            <button className="wow-btn" onClick={() => setIndex(Math.min(blueprint.questions.length - 1, index + 1))} disabled={index + 1 >= blueprint.questions.length}>Nächste Frage</button>
            <button className="wow-btn" onClick={saveAttempt} disabled={!isComplete}>Ergebnis speichern</button>
            <button className="wow-btn" onClick={reset}>Neu starten</button>
          </div>
        </div>
      ) : null}

      {isComplete && (
        <div className="wow-card" style={{ padding: 18, marginTop: 14 }}>
          <h2 style={{ marginTop: 0 }}>Auswertung: {summary.label}</h2>
          <p style={{ color: "var(--wow-muted)", fontSize: 13 }}>
            Durchschnitt {summary.average}%. Speichere den Versuch, wiederhole schwache Karten in RED Recall
            und nutze den Pruefungs-Coach fuer den Tagesplan.
          </p>

          {skills.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <strong style={{ fontSize: 13.5 }}>🧠 Skill-Bilanz</strong>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                {skills.map((s) => {
                  const farbe = s.schnitt >= 70 ? "#3fb950" : s.schnitt >= 50 ? "#e0404d" : "#b5675f";
                  return (
                    <div key={s.skill}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 3 }}>
                        <span>{s.skill === "Recall" ? "Recall (Karten)" : s.skill === "Verstehen" ? "Verstehen (Notizen)" : s.skill} · {s.bewertet}/{s.anzahl}</span>
                        <span style={{ fontWeight: 700, color: farbe }}>{s.schnitt}%</span>
                      </div>
                      <div role="progressbar" aria-valuenow={s.schnitt} aria-valuemin={0} aria-valuemax={100} aria-label={`${s.skill}: ${s.schnitt} Prozent`} style={{ height: 7, borderRadius: 6, background: "var(--panel-2)", overflow: "hidden" }}>
                        <div style={{ width: `${s.schnitt}%`, height: "100%", background: farbe, borderRadius: 6 }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {schwach.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <strong style={{ fontSize: 13.5, color: "var(--red-ink-schlecht)" }}>🔁 Schwaechste Fragen</strong>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                {schwach.map((w) => (
                  <div key={w.frage.id} style={{ padding: "7px 10px", borderRadius: 8, background: "var(--panel-2)", fontSize: 12.5 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "baseline" }}>
                      <span style={{ opacity: 0.85 }}>{w.frage.prompt}</span>
                      <span style={{ fontWeight: 700, color: "var(--red-ink-schlecht)", fontVariantNumeric: "tabular-nums" }}>{w.score}%</span>
                    </div>
                    {w.fehlBegriffe.length > 0 && (
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 5 }}>
                        {w.fehlBegriffe.slice(0, 4).map((t) => <span key={t} className="wow-chip" style={{ fontSize: 11 }}>fehlt: {t}</span>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {luecken.length > 0 && (
                <p style={{ fontSize: 12.5, color: "var(--wow-muted)", marginTop: 8 }}>
                  Haeufigste Luecken: {luecken.map((l) => `${l.term}${l.anzahl > 1 ? ` (${l.anzahl}×)` : ""}`).join(", ")}
                </p>
              )}
            </div>
          )}

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
            <button className="wow-btn primary" onClick={saveAttempt}>Versuch speichern</button>
            {schwach.length > 0 && (
              <button className="wow-btn" onClick={startWiederholung} style={{ borderColor: "#b5675f" }}>
                🔁 Nur schwache Fragen wiederholen ({schwach.length})
              </button>
            )}
            <button className="wow-btn" onClick={() => onNavigate("recall")}>RED Recall</button>
            <button className="wow-btn" onClick={() => onNavigate("path")}>RED Path</button>
          </div>
        </div>
      )}
    </div>
  );
}
