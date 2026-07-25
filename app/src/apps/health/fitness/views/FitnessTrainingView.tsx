import { FitnessInfoCard } from "./FitnessInfoCard";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessTrainingView(props: FitnessViewProps) {
  return (
    <FitnessInfoCard
      {...props}
      icon="💪"
      title="Training"
      text="Kraft-Logs, Übungen und Rechner bleiben im RED Gym. Fitness verbindet diese Daten später mit Plan und Fortschritt."
      target="gym"
      cta="RED Gym öffnen"
    />
  );
}
