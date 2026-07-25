import { FitnessInfoCard } from "./FitnessInfoCard";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessEinkaufView(props: FitnessViewProps) {
  return (
    <FitnessInfoCard
      {...props}
      icon="🛒"
      title="Einkauf"
      text="Wochenlisten für Woche A und B sind im Ernährungsplan aktiv. Vorratsabzug und Packungsrundung werden hier anschließend ergänzt."
      target="ernaehrung"
      ernaehrungAnsicht="einkauf"
      cta="Wochen-Einkauf öffnen"
    />
  );
}
