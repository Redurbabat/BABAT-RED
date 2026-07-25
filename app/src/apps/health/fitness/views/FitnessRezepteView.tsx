import { useMemo } from "react";
import { useDB } from "../../../../hooks/useDB";
import { leseFitness } from "../services/FitnessState";
import { SMV_REZEPTE, SMV_QUELLE } from "../data/fitnessRezepte";
import { importiereSmvRezepte, istImportiert, neueRezepte } from "../services/FitnessRezeptImport";
import type { FitnessViewProps } from "./FitnessViewProps";

export default function FitnessRezepteView({ showToast, onNavigate }: FitnessViewProps) {
  const [db, update] = useDB();
  const fitness = useMemo(() => leseFitness(db), [db]);
  const offen = useMemo(() => neueRezepte(fitness).length, [fitness]);

  const importieren = () => {
    update(importiereSmvRezepte());
    showToast(offen > 0 ? `${offen} Rezepte importiert 🍳` : "Alle Rezepte sind schon importiert ✔");
  };

  return (
    <div className="red-fitness-view-grid">
      <article className="wow-card red-fitness-card">
        <header className="red-fitness-card-heading">
          <div>
            <p className="red-fitness-eyebrow">Rezepte</p>
            <h2 id="fitness-view-heading">8 High-Protein-Rezepte</h2>
          </div>
          <button className="wow-btn" onClick={importieren}>
            {offen > 0 ? `Alle importieren (${offen})` : "✔ importiert"}
          </button>
        </header>
        <p className="red-fitness-note">
          Kuratierte Auswahl aus <strong>{SMV_QUELLE}</strong> — Zutaten, Näherungs-Makros und Zubereitung. Importierte Rezepte liegen in deiner Fitness-Sammlung (bearbeitbar, KI-tabu).
        </p>
        <div className="red-fitness-actions">
          <button className="wow-btn" onClick={() => onNavigate("ernaehrung")}>
            🍽️ Rezepte des Ernährungsplans
          </button>
        </div>
      </article>

      {SMV_REZEPTE.map((r) => {
        const drin = istImportiert(fitness, r.code);
        return (
          <article key={r.code} className="wow-card red-fitness-card">
            <header className="red-fitness-card-heading">
              <div>
                <p className="red-fitness-eyebrow">{r.kategorie}{drin ? " · ✓ importiert" : ""}</p>
                <h3 style={{ margin: 0 }}>{r.name}</h3>
              </div>
              <span className="red-fitness-goal-chip">{r.kcal} kcal</span>
            </header>
            <p className="red-fitness-note" style={{ marginTop: 4 }}>
              {r.proteinG} g Protein · {r.khG} g KH · {r.fettG} g Fett{r.portionen > 1 ? ` · ${r.portionen} Portionen` : ""}
            </p>
            <details>
              <summary style={{ cursor: "pointer", fontSize: 13, opacity: 0.85 }}>Zutaten &amp; Zubereitung</summary>
              <div style={{ marginTop: 8, display: "grid", gap: 8 }}>
                <div>
                  <strong style={{ fontSize: 12.5 }}>Zutaten</strong>
                  <ul style={{ margin: "4px 0 0", paddingLeft: 18, fontSize: 12.5, opacity: 0.9 }}>
                    {r.zutaten.map((z, i) => <li key={i}>{z}</li>)}
                  </ul>
                </div>
                <div>
                  <strong style={{ fontSize: 12.5 }}>Zubereitung</strong>
                  <ol style={{ margin: "4px 0 0", paddingLeft: 18, fontSize: 12.5, opacity: 0.9 }}>
                    {r.zubereitung.map((s, i) => <li key={i} style={{ marginBottom: 3 }}>{s}</li>)}
                  </ol>
                </div>
                {r.mealPrepTipp && (
                  <p style={{ margin: 0, fontSize: 12, opacity: 0.75 }}>🧑‍🍳 {r.mealPrepTipp}</p>
                )}
                <p style={{ margin: 0, fontSize: 11, opacity: 0.6 }}>Quelle: {r.quelle}</p>
              </div>
            </details>
          </article>
        );
      })}
    </div>
  );
}
