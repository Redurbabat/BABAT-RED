import { useMemo } from "react";
import { useDB } from "../../../../hooks/useDB";
import { iso } from "../../../../utils/date";
import { makroSumme, prozent, fettImBand } from "../calculations/FitnessMakroService";
import { letztesGewicht, wasserHeuteMl } from "../services/FitnessGesundheitAdapter";
import { aktivesZiel, leseFitness } from "../services/FitnessState";
import { toggleGeplanteMahlzeit, istGeloggt } from "../services/FitnessVerzehrService";
import { tagFuer } from "../../ernaehrung/services/ErnaehrungService";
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
export default function FitnessHeuteView({ onNavigate, showToast }: FitnessViewProps) {
  const [db, update] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const ziel = aktivesZiel(fitness);
  const heuteDatum = iso(new Date());
  const istHeute = useMemo(
    () => makroSumme(fitness.mealEntries.filter((entry) => entry.date === heuteDatum)),
    [fitness, heuteDatum],
  );
  const planTag = useMemo(() => tagFuer(heuteDatum), [heuteDatum]);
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

      <article className="wow-card red-fitness-card">
        <p className="red-fitness-eyebrow">Was hast du heute gegessen?</p>
        <p className="red-fitness-note">
          Hake die Mahlzeiten deines Plans (Zyklustag {planTag.tag}) ab — die Ist-Werte oben füllen sich sofort.
        </p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 4 }}>
          {planTag.mahlzeiten.map((m) => {
            const gegessen = istGeloggt(fitness, heuteDatum, m.code, m.position);
            return (
              <li key={m.code || m.position}>
                <label
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "6px 4px", cursor: "pointer", opacity: gegessen ? 0.7 : 1 }}
                >
                  <input
                    type="checkbox"
                    checked={gegessen}
                    onChange={() => {
                      update(toggleGeplanteMahlzeit(heuteDatum, m));
                      showToast(gegessen ? `${m.name} abgewählt` : `${m.name} als gegessen ✓`);
                    }}
                    aria-label={`${m.name} als gegessen markieren`}
                  />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <strong>{m.position}</strong> · {m.name}
                  </span>
                  <span style={{ fontSize: 12, opacity: 0.7, whiteSpace: "nowrap" }}>
                    {m.kcal} kcal · {Math.round(m.protein)} P
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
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
