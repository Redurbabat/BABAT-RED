import { FitnessInfoCard } from "./FitnessInfoCard";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessRezepteView(props: FitnessViewProps) {
  return (
    <FitnessInfoCard
      {...props}
      icon="🍳"
      title="Rezepte"
      text="Öffne die Rezeptansicht des Ernährungsplans. Dieser Health-interne Weg funktioniert auch, wenn RED Fitness als einzelne App läuft."
      target="ernaehrung"
      ernaehrungAnsicht="rezepte"
      cta="Fitness-Rezepte öffnen"
    />
  );
}
