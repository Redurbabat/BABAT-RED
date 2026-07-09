import type { FreierSlotVorschlag } from "../services/ConflictResolutionSuggestionService";

interface Props {
  vorschlag: FreierSlotVorschlag | null;
}

/**
 * Zeigt einen kleinen Hinweis, wenn der gewählte Termin mit einem bestehenden
 * Termin kollidiert und ein freier Slot in der Nähe verfügbar ist. Rendert
 * nichts, wenn kein Vorschlag vorliegt.
 */
export function ConflictResolutionSuggestionWidget({ vorschlag }: Props) {
  if (!vorschlag) return null;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderRadius: 8,
        background: "rgba(234, 179, 8, 0.12)",
        border: "1px solid rgba(234, 179, 8, 0.4)",
        color: "#b45309",
        fontSize: 13,
        lineHeight: 1.4,
      }}
    >
      <span>
        ⚠️ Terminkonflikt — freier Slot verfügbar: {vorschlag.start}–{vorschlag.ende}
      </span>
    </div>
  );
}
