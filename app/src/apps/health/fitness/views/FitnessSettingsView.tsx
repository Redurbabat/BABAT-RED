import { useMemo } from "react";
import { useDB } from "../../../../hooks/useDB";
import { aktivesZiel, leseFitness } from "../services/FitnessState";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessSettingsView({ showToast }: FitnessViewProps) {
  const [db] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const ziel = aktivesZiel(fitness);

  return (
    <div className="red-fitness-view-grid">
      <article className="wow-card red-fitness-card">
        <p className="red-fitness-eyebrow">Deine Basis</p>
        <h2 id="fitness-view-heading">Einstellungen</h2>
        <dl className="red-fitness-settings-list">
          <div><dt>Aktives Ziel</dt><dd>{ziel.name}</dd></div>
          <div><dt>Kalorien</dt><dd>{ziel.kcal} kcal</dd></div>
          <div><dt>Makros</dt><dd>{ziel.proteinG} g Protein · {ziel.khG} g KH · {ziel.fettG} g Fett</dd></div>
          <div><dt>Wasser</dt><dd>{ziel.wasserZielMl} ml</dd></div>
          <div><dt>Einheiten</dt><dd>{fitness.settings.einheitGewicht} · {fitness.settings.einheitVolumen}</dd></div>
        </dl>
        <button
          className="wow-btn"
          onClick={() => showToast("Ziele bearbeiten folgt mit dem Ernährungskern in Phase 3.")}
        >
          Ziele bearbeiten
        </button>
      </article>

      <aside className="wow-card red-fitness-card red-fitness-disclaimer">
        <strong>Privat und nur informativ</strong>
        <p>
          RED Fitness ist ein Organisations- und Tracking-Werkzeug, keine medizinische
          Beratung. Fitnessdaten bleiben lokal und gehen ohne ausdrückliche Freigabe
          nicht an externe KI.
        </p>
      </aside>
    </div>
  );
}
