import { verschiebeDatum } from "../services/PostponeService";

/**
 * Schnell-Aktion beim Bearbeiten eines Termins: Datum um +1 Tag / +1 Woche / +1 Monat
 * verschieben. Rein UI — die aufrufende Stelle entscheidet, was mit dem neuen Datum
 * passiert (z. B. Formularfeld setzen).
 */
export function PostponeButtons({
  datum,
  onPostpone,
}: {
  datum: string;
  onPostpone: (neuesDatum: string) => void;
}) {
  const optionen: { label: string; einheit: "tag" | "woche" | "monat" }[] = [
    { label: "+1 Tag", einheit: "tag" },
    { label: "+1 Woche", einheit: "woche" },
    { label: "+1 Monat", einheit: "monat" },
  ];

  return (
    <div
      style={{
        display: "flex",
        gap: 6,
        flexWrap: "wrap",
        alignItems: "center",
      }}
    >
      {optionen.map((opt) => (
        <button
          key={opt.einheit}
          type="button"
          onClick={() => onPostpone(verschiebeDatum(datum, opt.einheit, 1))}
          style={{
            padding: "4px 10px",
            fontSize: 12,
            borderRadius: 8,
            border: "1px solid var(--border, #333)",
            background: "var(--surface-2, #1c1c1f)",
            color: "var(--text, #e6e6e6)",
            cursor: "pointer",
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
