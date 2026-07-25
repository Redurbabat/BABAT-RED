import { FitnessInfoCard } from "./FitnessInfoCard";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessFortschrittView(props: FitnessViewProps) {
  return (
    <FitnessInfoCard
      {...props}
      icon="📈"
      title="Fortschritt"
      text="Gewicht, Wasser, Schlaf und Blutdruck bleiben in deinem geschützten Gesundheitsbereich – eine Quelle, keine Kopien."
      target="koerper"
      cta="Körper & Gesundheit öffnen"
    />
  );
}
