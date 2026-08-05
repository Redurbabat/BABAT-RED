import { useEffect, useMemo, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { uid } from "../../../../database/store";
import { GYM_UEBUNGEN } from "../data/uebungen";
import { PLAN_FALLBACK, planUebungen, type Trainingsplan } from "../data/trainingsplaene";
import { addGymLog, verlaufFuer } from "../services/GymService";
import { heutigesTraining, naechstesTraining, rotationVor } from "../services/GymRotationService";
import { naechsteLast } from "../services/GymProgressionService";
import { spieleErfolg } from "../../../../settings/redSound";
import { GymExerciseScene } from "./GymExerciseScene";

/** „Letztes Mal" je Übung (G5.3): jüngste frühere Session (sessionId, sonst
 * Datum), formatiert als „45 kg × 8, 8, 7" — sonst trainiert man blind. */
function letztesMal(saetze: ReturnType<typeof verlaufFuer>, aktuelleSession: string): string | null {
  const fremde = saetze.filter((l) => l.sessionId !== aktuelleSession);
  if (!fremde.length) return null;
  const kopf = fremde[0];
  const gruppe = fremde.filter((l) => (kopf.sessionId ? l.sessionId === kopf.sessionId : l.datum === kopf.datum));
  const wdhs = gruppe.map((l) => l.wdh).join(", ");
  return kopf.gewicht > 0 ? `${kopf.gewicht} kg × ${wdhs}` : `Körpergewicht × ${wdhs}`;
}

export function GymActiveTraining({ plan, onFinish, showToast }: { plan: Trainingsplan; onFinish: () => void; showToast: (message: string) => void }) {
  const [db, update] = useDB();
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [setsDone, setSetsDone] = useState(0);
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [rest, setRest] = useState(0);
  // G5.5: EINE Session-Id für die ganze Einheit — gruppiert alle Sätze.
  const [sessionId] = useState(() => uid());
  const eintraege = useMemo(() => planUebungen(plan), [plan]);
  const eintrag = eintraege[exerciseIndex] ?? { uebungId: "", ...PLAN_FALLBACK };
  const exercise = GYM_UEBUNGEN.find((u) => u.id === eintrag.uebungId);
  const targetSets = eintrag.saetze;
  const einheit = eintrag.zeitBasiert ? "Sek." : "Wdh";
  const vorher = useMemo(
    () => (exercise ? letztesMal(verlaufFuer(db, exercise.id), sessionId) : null),
    [db, exercise, sessionId],
  );

  // G6: Progressions-Vorschlag je Übung — als überschreibbare Vorbelegung.
  const vorschlag = useMemo(
    () => (exercise ? naechsteLast(db, plan, exercise.id) : null),
    // Nur beim Übungswechsel neu rechnen — die eigenen Sätze DIESER Session
    // sollen den Vorschlag nicht laufend verschieben.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exercise?.id, plan],
  );

  // G5.2/G6.2: Eingaben je Übung vorbelegen (Gewicht aus dem Vorschlag,
  // Wdh aus Vorschlag bei Körpergewicht, sonst unterer Zielwert).
  useEffect(() => {
    setWeight(vorschlag && vorschlag.gewicht > 0 ? String(vorschlag.gewicht) : "");
    setReps(String(vorschlag?.wdh ?? eintrag.wdhVon));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eintrag.uebungId, eintrag.wdhVon]);

  // Date.now()-Anker statt Sekunden-Dekrement (Muster RedTimer): kein Drift,
  // EIN Interval pro Pause; bei 0 → Erfolgston (Sound-Opt-in) + Vibration.
  const restEnde = useRef(0);
  const restAktiv = rest > 0;
  useEffect(() => {
    if (!restAktiv) return;
    const timer = window.setInterval(() => {
      const verbleibend = Math.max(0, Math.ceil((restEnde.current - Date.now()) / 1000));
      setRest(verbleibend);
      if (verbleibend <= 0) {
        window.clearInterval(timer);
        spieleErfolg();
        try { navigator.vibrate?.(200); } catch { /* nicht unterstützt */ }
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [restAktiv]);

  const starteRest = (sekunden: number) => {
    restEnde.current = Date.now() + sekunden * 1000;
    setRest(sekunden);
  };

  if (!exercise) return null;

  const logSet = () => {
    const parsedWeight = Number.parseFloat(weight.replace(",", ".")) || 0;
    const parsedReps = Number.parseInt(reps, 10) || 0;
    if (parsedReps < 1) { showToast(`Bitte ${einheit === "Sek." ? "Sekunden" : "Wiederholungen"} eingeben.`); return; }
    update(addGymLog(exercise.id, parsedWeight, parsedReps, 1, { sessionId, planId: plan.id }));
    setSetsDone((current) => current + 1);
    starteRest(eintrag.pauseSek);
    showToast(`Satz ${setsDone + 1} für ${exercise.name} gespeichert.`);
  };

  // G5.6: Abschluss der LETZTEN Übung rückt die Rotation vor — aber nur, wenn
  // diese Einheit die aktuell anstehende ist (freie Zirkel/Alt-Pläne ändern
  // die Reihe nicht). Der Exit-Knopf oben bricht nur ab, ohne vorzurücken.
  const abschliessen = () => {
    if (heutigesTraining(db).id === plan.id) {
      const danach = naechstesTraining(db).name; // VOR dem Vorschieben lesen (Store mutiert in place)
      update(rotationVor());
      showToast(`✅ ${plan.name} erledigt. Als Nächstes: ${danach}.`);
    }
    onFinish();
  };

  const nextExercise = () => {
    if (exerciseIndex + 1 >= eintraege.length) { abschliessen(); return; }
    setExerciseIndex((current) => current + 1);
    setSetsDone(0);
    setWeight("");
    setRest(0);
  };

  return (
    <section className="gym-live-training" aria-label="Aktives Training">
      <header className="gym-live-header">
        <div><p className="red-kicker">AKTIVES TRAINING</p><h2>{plan.name}</h2><span>{exerciseIndex + 1} von {eintraege.length} Übungen</span></div>
        <button className="gym-live-exit" onClick={onFinish}>Training beenden</button>
      </header>

      <div className="gym-live-layout">
        <div className="gym-live-main wow-card">
          <GymExerciseScene exercise={exercise} />
          <div className="gym-live-exercise-title"><span>{exercise.emoji}</span><div><h3>{exercise.name}</h3><p>{exercise.muskeln.join(" · ")}</p></div></div>
          <p className="gym-live-ziel">
            Ziel: {targetSets} × {eintrag.wdhVon}–{eintrag.wdhBis} {einheit} · Pause {Math.floor(eintrag.pauseSek / 60)}:{String(eintrag.pauseSek % 60).padStart(2, "0")}
            {vorher && <> · <strong data-e2e="gym-letztes-mal">Letztes Mal: {vorher}</strong></>}
          </p>
          {vorschlag && vorher && <p className="gym-live-ziel" data-e2e="gym-vorschlag">💡 {vorschlag.grund}</p>}
          <div className="gym-set-progress" aria-label={`Sätze: ${setsDone} von ${targetSets}`}>
            {Array.from({ length: targetSets }, (_, set) => <span key={set} className={set < setsDone ? "done" : ""}>{set + 1}</span>)}
          </div>
          {rest > 0 && <div className="gym-rest-panel" role="timer"><strong>Pause {Math.floor(rest / 60)}:{String(rest % 60).padStart(2, "0")}</strong><span>Regeneration zwischen den Sätzen</span><button onClick={() => setRest(0)}>Pause überspringen</button></div>}
          {setsDone < targetSets ? (
            <div className="gym-live-log">
              <label>Gewicht<input value={weight} inputMode="decimal" onChange={(event) => setWeight(event.target.value)} placeholder="kg" /></label>
              <label>{einheit === "Sek." ? "Sekunden" : "Wiederholungen"}<input value={reps} inputMode="numeric" onChange={(event) => setReps(event.target.value)} /></label>
              <button className="wow-btn primary" onClick={logSet}>Satz speichern</button>
            </div>
          ) : <button className="wow-btn primary gym-next-exercise" onClick={nextExercise}>{exerciseIndex + 1 === eintraege.length ? "Training abschließen" : "Nächste Übung"}</button>}
        </div>

        <aside className="gym-workout-queue" aria-label="Trainingsreihenfolge">
          <p className="red-kicker">HEUTE</p>
          {eintraege.map((item, index) => {
            const u = GYM_UEBUNGEN.find((kandidat) => kandidat.id === item.uebungId);
            return u ? (
              <button key={`${item.uebungId}-${index}`} className={index === exerciseIndex ? "active" : ""} onClick={() => { setExerciseIndex(index); setSetsDone(0); setRest(0); }}>
                <span>{String(index + 1).padStart(2, "0")}</span><strong>{u.name}</strong><small>{index < exerciseIndex ? "Erledigt" : index === exerciseIndex ? "Aktiv" : `${item.saetze} × ${item.wdhVon}–${item.wdhBis}`}</small>
              </button>
            ) : null;
          })}
        </aside>
      </div>
      <p className="red-muted gym-live-note">Sätze werden lokal gespeichert. Passe Gewicht und Wiederholungen an deine heutige Form an.</p>
    </section>
  );
}
