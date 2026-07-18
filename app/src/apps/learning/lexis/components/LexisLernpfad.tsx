import { useDB } from "../../../../hooks/useDB";
import { lexisNiveauLeiter } from "../services/LexisService";
import type { LexisNiveau } from "../../../../database/schema";

const NIVEAU_FARBE: Record<LexisNiveau, string> = {
  A1: "#34d399", A2: "#4ade80", B1: "#f59e0b", B2: "#fb923c", C1: "#f87171", C2: "#8d6c3c",
};

// Motivations-Schwelle: 70 % der Wörter des Vorgänger-Niveaus gelernt. Das ist
// KEINE Zugriffssperre — jede Sprosse bleibt anklickbar, das eigene Wörterbuch
// gehört dem Nutzer. "Gesperrt" ist nur ein freundlicher Hinweis, kein Gate.
const SCHWELLE_PROZENT = 70;

export type LexisLernpfadProps = {
  sprache?: string;
  onNiveauWaehlen?: (niveau: LexisNiveau) => void;
};

/** 🪜 Lernpfad-Leiter A1–C2: reine Sicht auf vorhandenen Fortschritt
 * (`lexisNiveauLeiter`) — keine eigene SRS-Logik. */
export function LexisLernpfad({ sprache, onNiveauWaehlen }: LexisLernpfadProps) {
  const [db] = useDB();
  const stufen = lexisNiveauLeiter(db, sprache);

  return (
    <div className="wow-card" style={{ padding: 16, display: "grid", gap: 10 }}>
      <strong style={{ fontSize: 14 }}>🪜 Lernpfad A1 → C2</strong>
      <div style={{ fontSize: 12, opacity: 0.65 }}>
        Fortschritt je Niveau in deinem eigenen Wörterbuch — nichts ist wirklich gesperrt,
        die Hinweise sind nur eine sanfte Empfehlung.
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        {stufen.map((stufe, i) => {
          const vorgaenger = i > 0 ? stufen[i - 1] : null;
          const empfohlen = !vorgaenger || vorgaenger.anzahl === 0 || vorgaenger.prozent >= SCHWELLE_PROZENT;
          const leer = stufe.anzahl === 0;
          const farbe = NIVEAU_FARBE[stufe.niveau];
          return (
            <button
              key={stufe.niveau}
              onClick={() => onNiveauWaehlen?.(stufe.niveau)}
              title={empfohlen ? undefined
                : `Tipp: erst ${vorgaenger?.niveau} festigen (${vorgaenger?.prozent}% gelernt) — du kannst trotzdem direkt hier weiterlernen.`}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px",
                borderRadius: 10, border: "1px solid rgba(148,163,184,0.2)",
                background: "rgba(148,163,184,0.06)", cursor: "pointer", textAlign: "left",
                opacity: leer ? 0.55 : 1,
              }}
            >
              <span style={{ width: 30, fontWeight: 700, fontSize: 13, color: farbe }}>{stufe.niveau}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div role="progressbar" aria-valuenow={stufe.prozent} aria-valuemin={0} aria-valuemax={100}
                  aria-label={leer ? `${stufe.niveau}: noch keine Wörter` : `${stufe.niveau}: ${stufe.gelernt} von ${stufe.anzahl} gelernt (${stufe.prozent} %)`}
                  style={{ background: "rgba(148,163,184,0.15)", borderRadius: 6, overflow: "hidden", height: 12 }}>
                  <div style={{
                    width: `${stufe.anzahl > 0 ? Math.max(4, stufe.prozent) : 0}%`,
                    height: "100%", background: farbe, transition: "width .3s",
                  }} />
                </div>
                <div style={{ fontSize: 11, opacity: 0.7, marginTop: 3 }}>
                  {leer ? "noch keine Wörter" : `${stufe.gelernt}/${stufe.anzahl} gelernt · ${stufe.prozent}%`}
                </div>
              </div>
              <span style={{ fontSize: 16, flexShrink: 0 }}>
                {empfohlen ? "🔓" : "🔒"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
