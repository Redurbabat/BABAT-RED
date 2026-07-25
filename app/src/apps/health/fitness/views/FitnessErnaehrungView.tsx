import { FitnessInfoCard } from "./FitnessInfoCard";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessErnaehrungView(props: FitnessViewProps) {
  return (
    <FitnessInfoCard
      {...props}
      icon="🍽️"
      title="Ernährung"
      text="Der kuratierte Ernährungsplan bleibt deine Quelle für Heute, Woche, Rezepte, Einkauf und Meal Prep. RED Fitness verbindet ihn, ohne Daten zu duplizieren."
      target="ernaehrung"
      ernaehrungAnsicht="heute"
      cta="Ernährungsplan öffnen"
    />
  );
}
