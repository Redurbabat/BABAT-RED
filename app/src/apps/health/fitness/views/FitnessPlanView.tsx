import { FitnessInfoCard } from "./FitnessInfoCard";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessPlanView(props: FitnessViewProps) {
  return (
    <FitnessInfoCard
      {...props}
      icon="📅"
      title="Plan"
      text="Der bestehende 14-Tage-Zyklus, die Kalenderzuordnung und dein Meal-Prep-Rhythmus sind bereits im Ernährungsplan verfügbar."
      target="ernaehrung"
      ernaehrungAnsicht="woche"
      cta="Plan öffnen"
    />
  );
}
