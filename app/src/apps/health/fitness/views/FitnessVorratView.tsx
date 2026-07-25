import { FitnessInfoCard } from "./FitnessInfoCard";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessVorratView(props: FitnessViewProps) {
  return (
    <FitnessInfoCard
      {...props}
      icon="📦"
      title="Vorrat"
      text="Noch ist kein Vorrat erfasst. Die kommende Ansicht bündelt Bestand, Mindestmengen, Ablaufdaten und geplante Reservierungen."
    />
  );
}
