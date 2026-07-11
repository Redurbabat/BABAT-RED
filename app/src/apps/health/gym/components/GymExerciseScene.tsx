import { useMemo } from "react";
import type { GymUebung } from "../data/uebungen";

type Movement = "push" | "pull" | "squat" | "hinge" | "curl" | "raise" | "plank" | "carry";

function movementFor(id: string): Movement {
  if (["bankdruecken", "liegestuetz", "schraegbank", "dips", "schulterdruecken"].includes(id)) return "push";
  if (["klimmzug", "rudern_lh", "latzug", "facepull", "pullover"].includes(id)) return "pull";
  if (["kniebeuge", "goblet", "beinpresse", "ausfallschritt", "bulgarian", "burpees"].includes(id)) return "squat";
  if (["kreuzheben", "rdl", "good_morning", "kbswing", "hyperextension", "beincurl"].includes(id)) return "hinge";
  if (["bizepscurl", "hammercurl", "preacher_curl", "concentration_curl"].includes(id)) return "curl";
  if (["seitheben", "shrugs", "reverse_fly", "frontheben", "wadenheben"].includes(id)) return "raise";
  if (["plank", "seitplank", "dead_bug", "ab_rollout"].includes(id)) return "plank";
  return "carry";
}

export function GymExerciseScene({ exercise }: { exercise: GymUebung }) {
  const movement = useMemo(() => movementFor(exercise.id), [exercise.id]);
  return (
    <div className={`gym-scene gym-scene-${movement}`} role="img" aria-label={`3D-Bewegungsmodell für ${exercise.name}`}>
      <div className="gym-scene-grid" aria-hidden="true" />
      <div className="gym-figure" aria-hidden="true">
        <span className="gym-figure-head" />
        <span className="gym-figure-torso" />
        <span className="gym-figure-arm gym-figure-arm-left" />
        <span className="gym-figure-arm gym-figure-arm-right" />
        <span className="gym-figure-leg gym-figure-leg-left" />
        <span className="gym-figure-leg gym-figure-leg-right" />
        <span className="gym-figure-bar" />
      </div>
      <div className="gym-scene-caption">
        <span className="gym-scene-live-dot" />
        <span>Bewegung: {movement === "hinge" ? "Hüftknick" : movement === "raise" ? "Heben" : movement === "carry" ? "Tragen" : movement}</span>
      </div>
    </div>
  );
}
