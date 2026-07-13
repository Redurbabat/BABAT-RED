import { useMemo } from "react";
import type { GymUebung } from "../data/uebungen";

type MotionVisual = "push" | "pull" | "squat";

const PULL_IDS = ["klimmzug", "rudern_lh", "latzug", "facepull", "kabelrudern", "pullover", "reverse_fly"];
const SQUAT_IDS = ["kniebeuge", "goblet", "beinpresse", "ausfallschritt", "bulgarian", "sissy_squat", "beincurl", "wadenheben"];

function visualFor(exercise: GymUebung): MotionVisual {
  if (PULL_IDS.includes(exercise.id) || exercise.muskeln.some((muscle) => /rücken|latissimus/i.test(muscle))) return "pull";
  if (SQUAT_IDS.includes(exercise.id) || exercise.muskeln.some((muscle) => /quadrizeps|beine|gesäß/i.test(muscle))) return "squat";
  return "push";
}

const visualAssets: Record<MotionVisual, { start: string; end: string; cue: string }> = {
  push: {
    start: "/react/assets/gym/bench-press-bottom.png",
    end: "/react/assets/gym/bench-press-muscle-focus.png",
    cue: "Kontrolliert absenken, dann kraftvoll drücken",
  },
  pull: {
    start: "/react/assets/gym/cable-row-start.png",
    end: "/react/assets/gym/cable-row-muscle-focus.png",
    cue: "Schulterblätter führen die Zugbewegung",
  },
  squat: {
    start: "/react/assets/gym/barbell-squat-top.png",
    end: "/react/assets/gym/barbell-squat-muscle-focus.png",
    cue: "Rumpf stabil, Knie folgen der Fußlinie",
  },
};

export function GymExerciseScene({ exercise }: { exercise: GymUebung }) {
  const visual = useMemo(() => visualFor(exercise), [exercise]);
  const asset = visualAssets[visual];

  return (
    <section className={`gym-motion-atlas gym-motion-${visual}`} aria-label={`RED Motion Visual für ${exercise.name}`}>
      <div className="gym-motion-frames" aria-hidden="true">
        <img className="gym-motion-start" src={asset.start} alt="" />
        <img className="gym-motion-end" src={asset.end} alt="" />
      </div>
      <div className="gym-motion-overlay">
        <span className="gym-scene-live-dot" />
        <strong>RED Motion</strong>
        <span>Start</span><i aria-hidden="true" /><span>Ende</span>
      </div>
      <div className="gym-motion-muscles">
        {exercise.muskeln.slice(0, 3).map((muscle) => <span key={muscle}>{muscle}</span>)}
      </div>
      <p>{asset.cue}</p>
    </section>
  );
}
