import { FitnessInfoCard } from "./FitnessInfoCard";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessPrepView(props: FitnessViewProps) {
  return (
    <FitnessInfoCard
      {...props}
      icon="🥣"
      title="Meal Prep"
      text="Der Rhythmus Sonntag und Mittwoch ist im Ernährungsplan sichtbar. Sessions, Timer und Vorrats-Updates werden hier ergänzt."
      target="ernaehrung"
      ernaehrungAnsicht="prep"
      cta="Meal Prep öffnen"
    />
  );
}
