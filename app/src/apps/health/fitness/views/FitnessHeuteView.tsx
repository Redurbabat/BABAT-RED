import { useMemo } from "react";
import { useDB } from "../../../../hooks/useDB";
import { iso } from "../../../../utils/date";
import { makroSumme, prozent, fettImBand } from "../calculations/FitnessMakroService";
import { letztesGewicht, wasserHeuteMl } from "../services/FitnessGesundheitAdapter";
import { aktivesZiel, leseFitness } from "../services/FitnessState";
import type { FitnessViewProps } from "./FitnessViewProps";

type MakroBalkenProps = {
  label: string;
  ist: number;
  ziel: number;
  einheit: string;
  imZielband?: boolean;
};

function MakroBalken({
  label,
  ist,
  ziel,
  einheit,
  imZielband = true,
}: MakroBalkenProps) {
  const rohProzent = Math.max(0, Math.round(prozent(ist, ziel)));
  const balkenProzent = Math.min(100, rohProzent);
  const istText = Math.round(ist);
  const zielText = Math.round(ziel);
  const bandHinweis = imZielband ? "" : ", außerhalb des Zielbands";

  return (
    <div className="red-fitness-macro">
      <div className="red-fitness-macro-label">
        <span>{label}</span>
        <span>
          <strong>{istText}</strong> / {zielText} {einheit}
          {!imZielband && <span aria-hidden="true"> ⚠️</span>}
        </span>
      </div>
      <div
        className="red-fitness-progress"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={balkenProzent}
        aria-valuetext={`${istText} von ${zielText} ${einheit}, ${rohProzent} Prozent${bandHinweis}`}
      >
        <span style={{ width: `${balkenProzent}%` }} />
      </div>
    </div>
  );
}
export default function FitnessHeuteView({ onNavigate }: FitnessViewProps) {
  const [db] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const ziel = aktivesZiel(fitness);
  const heuteDatum = iso(new Date());
  const istHeute = useMemo(
    () => makroSumme(fitness.mealEntries.filter((entry) => entry.date === heuteDatum)),
    [fitness, heuteDatum],
  );
  const gewicht = letztesGewicht(db);
  const wasserMl = wasserHeuteMl(db);
  const datum = new Intl.DateTimeFormat("de-CH", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  }).format(new Date());

  return (
    <div className="red-fitness-view-grid">
      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Heute · {datum}</p>
            <h2 id="fitness-view-heading">Dein Tageskompass</h2>
          </div>
          <span className="red-fitness-goal-chip">Ziel: {ziel.name}</span>
        </header>

        <div className="red-fitness-macro-grid">
          <MakroBalken label="Kalorien" ist={istHeute.kcal} ziel={ziel.kcal} einheit="kcal" />
          <MakroBalken label="Protein" ist={istHeute.proteinG} ziel={ziel.proteinG} einheit="g" />
          <MakroBalken label="Kohlenhydrate" ist={istHeute.khG} ziel={ziel.khG} einheit="g" />
          <MakroBalken
            label="Fett"
            ist={istHeute.fettG}
            ziel={ziel.fettG}
            einheit="g"
            imZielband={fettImBand(istHeute.fettG, ziel.fettMinG, ziel.fettMaxG)}
          />
        </div>

        <p className="red-fitness-note">
          Ist-Werte aus deinem Verzehr-Log. Fett-Zielband: {ziel.fettMinG}–{ziel.fettMaxG} g.
        </p>
      </article>

      <div className="red-fitness-signal-grid">
        <article className="wow-card red-fitness-signal">
          <span aria-hidden="true">💧</span>
          <div>
            <small>Wasser heute</small>
            <strong>{wasserMl} / {ziel.wasserZielMl} ml</strong>
          </div>
        </article>
        <article className="wow-card red-fitness-signal">
          <span aria-hidden="true">⚖️</span>
          <div>
            <small>Letztes Gewicht</small>
            <strong>{gewicht != null ? `${gewicht} kg` : "Noch kein Eintrag"}</strong>
          </div>
        </article>
      </div>

      <article className="wow-card red-fitness-card">
        <p className="red-fitness-eyebrow">Schnellzugriff</p>
        <div className="red-fitness-actions">
          <button className="wow-btn" onClick={() => onNavigate("ernaehrung")}>
            🍽️ Ernährungsplan
          </button>
          <button className="wow-btn" onClick={() => onNavigate("koerper")}>
            🩺 Körper &amp; Gewicht
          </button>
          <button className="wow-btn" onClick={() => onNavigate("gym")}>
            💪 Gym
          </button>
        </div>
      </article>
    </div>
  );
}
