import { Activity, Orbit } from "lucide-react";
import type { GymAnimation, GymUebung } from "../data/uebungen";
import { GymMotionFigure } from "./GymMotionFigure";

const CUES: Record<GymAnimation, { phase: string; cue: string }> = {
  push: { phase: "Drücken", cue: "Kontrolliert absenken und aus stabiler Schulterposition kraftvoll drücken." },
  pull: { phase: "Ziehen", cue: "Die Schulterblätter führen, die Ellbogen folgen ohne Schwung." },
  squat: { phase: "Kniebeuge", cue: "Rumpf stabil halten, Knie folgen der Fußlinie und Druck bleibt über dem ganzen Fuß." },
  hinge: { phase: "Hüftscharnier", cue: "Die Hüfte bewegt sich nach hinten, während Wirbelsäule und Last stabil geführt werden." },
  press: { phase: "Vertikales Drücken", cue: "Rippen unten halten und die Last über eine kontrollierte Linie nach oben führen." },
  curl: { phase: "Armbeugung", cue: "Ellbogen fixieren, den Unterarm bewegen und die negative Phase langsam führen." },
  crunch: { phase: "Rumpfbeugung", cue: "Aus der Bauchspannung arbeiten und Nacken sowie Hüftbeuger ruhig halten." },
  plank: { phase: "Stabilisation", cue: "Kopf, Brustkorb und Becken bilden eine belastbare Linie bei ruhiger Atmung." },
  raise: { phase: "Anheben", cue: "Den Bewegungsradius kontrollieren und Gelenke nie mit Schwung verriegeln." },
  lunges: { phase: "Einbeinige Arbeit", cue: "Becken stabil halten und das vordere Knie sauber über dem Fuß führen." },
};

function inferAnimation(exercise: GymUebung): GymAnimation {
  if (exercise.animationType) return exercise.animationType;
  if (exercise.muskeln.some((muscle) => /rücken|latissimus|bizeps/i.test(muscle))) return "pull";
  if (exercise.muskeln.some((muscle) => /quadrizeps|beine|gesäß|waden/i.test(muscle))) return "squat";
  if (exercise.muskeln.some((muscle) => /core|bauch/i.test(muscle))) return "plank";
  return "push";
}

export function GymExerciseScene({ exercise, compact = false }: { exercise: GymUebung; compact?: boolean }) {
  const animation = inferAnimation(exercise);
  const cue = CUES[animation];

  return (
    <section className={`gym-biomechanics ${compact ? "is-compact" : ""}`} aria-label={`Biomechanik für ${exercise.name}`}>
      <div className="gym-biomechanics-stage">
        <GymMotionFigure type={animation} isPlaying={!compact} />
        <div className="gym-biomechanics-axis" aria-hidden="true"><i /><i /><i /></div>
      </div>
      <div className="gym-biomechanics-data">
        <p className="red-kicker"><Orbit size={13} /> RED MOTION LAB</p>
        <h3>{cue.phase}</h3>
        <p>{cue.cue}</p>
        <div className="gym-biomechanics-readout">
          <span><Activity size={13} /> kontrollierter Zyklus</span>
          <strong>{exercise.level ?? "Technik"}</strong>
        </div>
        <div className="gym-biomechanics-muscles">
          {exercise.muskeln.slice(0, 4).map((muscle) => <span key={muscle}>{muscle}</span>)}
        </div>
      </div>
    </section>
  );
}
