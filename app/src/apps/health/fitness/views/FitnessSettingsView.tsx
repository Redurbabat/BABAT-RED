import { useMemo } from "react";
import { useDB } from "../../../../hooks/useDB";
import { iso } from "../../../../utils/date";
import { aktivesZiel, leseFitness } from "../services/FitnessState";
import { addErinnerung } from "../../../projects/erinnerungen/services/ErinnerungenService";
import type { FitnessViewProps } from "./FitnessViewProps";

/* Ein-Klick-Erinnerungen (Phase 9d): klick-getrieben über den bestehenden
 * Erinnerungs-Kern (addErinnerung → RedPings), KEIN zweiter Notification-Pfad.
 * Dedup über den Erinnerungs-Text (erneuter Klick legt nichts doppelt an). */
const PREP_TEXT = "🧑‍🍳 Meal Prep: heute vorkochen (RED Fitness)";
const WIEGE_TEXT = "⚖️ Kurz wiegen und in RED Fitness eintragen";

function naechsterWochentag(wd: number): string {
  const d = new Date();
  d.setDate(d.getDate() + ((wd - d.getDay()) % 7 + 7) % 7);
  return iso(d);
}

export default function FitnessSettingsView({ showToast }: FitnessViewProps) {
  const [db, update] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const ziel = aktivesZiel(fitness);

  const hatPrep = db.erinnerungen.some((e) => e.text === PREP_TEXT && !e.erledigt);
  const hatWiegen = db.erinnerungen.some((e) => e.text === WIEGE_TEXT && !e.erledigt);

  const prepAnlegen = () => {
    if (hatPrep) { showToast("Prep-Erinnerungen sind schon aktiv ✔"); return; }
    update(addErinnerung(PREP_TEXT, naechsterWochentag(0), "09:00", "woechentlich")); // Sonntag
    update(addErinnerung(PREP_TEXT, naechsterWochentag(3), "09:00", "woechentlich")); // Mittwoch
    showToast("Prep-Erinnerung So + Mi 09:00 angelegt 🔔");
  };

  const wiegenAnlegen = () => {
    if (hatWiegen) { showToast("Wiege-Erinnerung ist schon aktiv ✔"); return; }
    update(addErinnerung(WIEGE_TEXT, iso(new Date()), "07:00", "taeglich"));
    showToast("Tägliche Wiege-Erinnerung 07:00 angelegt 🔔");
  };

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

      <article className="wow-card red-fitness-card">
        <p className="red-fitness-eyebrow">Erinnerungen</p>
        <h3 style={{ margin: 0 }}>Dranbleiben</h3>
        <p className="red-fitness-note">
          Legt normale RED-Erinnerungen an (Bereich Erinnerungen, dort jederzeit löschbar).
        </p>
        <div className="red-fitness-actions" style={{ marginTop: 6 }}>
          <button className="wow-btn" onClick={prepAnlegen} aria-pressed={hatPrep}>
            {hatPrep ? "✔ Prep-Erinnerung aktiv (So + Mi)" : "🧑‍🍳 Prep-Erinnerung So + Mi 09:00"}
          </button>
          <button className="wow-btn" onClick={wiegenAnlegen} aria-pressed={hatWiegen}>
            {hatWiegen ? "✔ Wiege-Erinnerung aktiv (täglich)" : "⚖️ Wiege-Erinnerung täglich 07:00"}
          </button>
        </div>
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
