import { useEffect, useRef, useState } from "react";
import { useDB } from "../../../../hooks/useDB";
import { GYM_UEBUNGEN } from "../data/uebungen";
import type { Trainingsplan } from "../data/trainingsplaene";
import { addGymLog } from "../services/GymService";
import { spieleErfolg } from "../../../../settings/redSound";
import { GymExerciseScene } from "./GymExerciseScene";

export function GymActiveTraining({ plan, onFinish, showToast }: { plan: Trainingsplan; onFinish: () => void; showToast: (message: string) => void }) {
  const [, update] = useDB();
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [setsDone, setSetsDone] = useState(0);
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("8");
  const [rest, setRest] = useState(0);
  const exercises = plan.uebungIds.map((id) => GYM_UEBUNGEN.find((exercise) => exercise.id === id)).filter((exercise) => exercise !== undefined);
  const exercise = exercises[exerciseIndex];
  const targetSets = 3;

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
    if (parsedReps < 1) { showToast("Bitte Wiederholungen eingeben."); return; }
    update(addGymLog(exercise.id, parsedWeight, parsedReps, 1));
    setSetsDone((current) => current + 1);
    starteRest(90);
    showToast(`Satz ${setsDone + 1} für ${exercise.name} gespeichert.`);
  };

  const nextExercise = () => {
    if (exerciseIndex + 1 >= exercises.length) { onFinish(); return; }
    setExerciseIndex((current) => current + 1);
    setSetsDone(0);
    setWeight("");
    setRest(0);
  };

  return (
    <section className="gym-live-training" aria-label="Aktives Training">
      <header className="gym-live-header">
        <div><p className="red-kicker">AKTIVES TRAINING</p><h2>{plan.name}</h2><span>{exerciseIndex + 1} von {exercises.length} Übungen</span></div>
        <button className="gym-live-exit" onClick={onFinish}>Training beenden</button>
      </header>

      <div className="gym-live-layout">
        <div className="gym-live-main wow-card">
          <GymExerciseScene exercise={exercise} />
          <div className="gym-live-exercise-title"><span>{exercise.emoji}</span><div><h3>{exercise.name}</h3><p>{exercise.muskeln.join(" · ")}</p></div></div>
          <div className="gym-set-progress" aria-label={`Sätze: ${setsDone} von ${targetSets}`}>
            {[0, 1, 2].map((set) => <span key={set} className={set < setsDone ? "done" : ""}>{set + 1}</span>)}
          </div>
          {rest > 0 && <div className="gym-rest-panel" role="timer"><strong>Pause {Math.floor(rest / 60)}:{String(rest % 60).padStart(2, "0")}</strong><span>Regeneration zwischen den Sätzen</span><button onClick={() => setRest(0)}>Pause überspringen</button></div>}
          {setsDone < targetSets ? (
            <div className="gym-live-log">
              <label>Gewicht<input value={weight} inputMode="decimal" onChange={(event) => setWeight(event.target.value)} placeholder="kg" /></label>
              <label>Wiederholungen<input value={reps} inputMode="numeric" onChange={(event) => setReps(event.target.value)} /></label>
              <button className="wow-btn primary" onClick={logSet}>Satz speichern</button>
            </div>
          ) : <button className="wow-btn primary gym-next-exercise" onClick={nextExercise}>{exerciseIndex + 1 === exercises.length ? "Training abschließen" : "Nächste Übung"}</button>}
        </div>

        <aside className="gym-workout-queue" aria-label="Trainingsreihenfolge">
          <p className="red-kicker">HEUTE</p>
          {exercises.map((item, index) => (
            <button key={item.id} className={index === exerciseIndex ? "active" : ""} onClick={() => { setExerciseIndex(index); setSetsDone(0); setWeight(""); setRest(0); }}>
              <span>{String(index + 1).padStart(2, "0")}</span><strong>{item.name}</strong><small>{index < exerciseIndex ? "Erledigt" : index === exerciseIndex ? "Aktiv" : "Geplant"}</small>
            </button>
          ))}
        </aside>
      </div>
      <p className="red-muted gym-live-note">Sätze werden lokal gespeichert. Passe Gewicht und Wiederholungen an deine heutige Form an.</p>
    </section>
  );
}
