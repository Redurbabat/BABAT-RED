import { useDB } from "../../../../hooks/useDB";
import { SYMPTOM_CHIPS, symptomeHeute, toggleSymptom, symptomMuster } from "../services/SymptomService";

/** 🤒 Symptom-Tagebuch (500er #281): Chips heute abhaken → 28-Tage-Muster. */
export function SymptomTagebuch() {
  const [db, update] = useDB();
  const heute = symptomeHeute(db);
  const muster = symptomMuster(db);

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>🤒 Symptom-Tagebuch</h3>
      <div style={{ fontSize: 12, opacity: 0.65, marginBottom: 8 }}>
        Wie geht's dem Körper heute? Antippen genügt — RED zeigt dir das Muster über 28 Tage.
      </div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        {SYMPTOM_CHIPS.map((chip) => {
          const aktiv = heute.includes(chip);
          return (
            <button
              key={chip}
              className="wow-chip"
              aria-pressed={aktiv}
              onClick={() => update(toggleSymptom(chip))}
              style={aktiv ? { outline: "2px solid #34d399", fontWeight: 700 } : undefined}
            >
              {aktiv ? "✓ " : ""}{chip}
            </button>
          );
        })}
      </div>
      {muster.length > 0 && (
        <div style={{ marginTop: 10, fontSize: 12.5, color: "var(--muted-c)" }}>
          📊 Letzte 28 Tage:{" "}
          {muster.slice(0, 5).map((m) => `${m.tag} ${m.anzahl}×`).join(" · ")}
          {muster[0] && muster[0].anzahl >= 7 && (
            <div style={{ color: "var(--red-gold-ink)", marginTop: 4 }}>
              ⚠️ „{muster[0].tag}" tritt häufig auf — bei anhaltenden Beschwerden ärztlich abklären.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
