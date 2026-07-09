// RED Kalender — kleiner Pin-Toggle-Button ("An Agenda-Spitze heften").
// Rein prop-getrieben, keine DB-/Store-Kopplung — der Aufrufer verdrahtet
// `gepinnt`/`onToggle` gegen EventPinService (istGepinnt/pinToggle).

interface PinButtonProps {
  gepinnt: boolean;
  onToggle: () => void;
}

export function PinButton({ gepinnt, onToggle }: PinButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={gepinnt ? "Von Agenda-Spitze lösen" : "An Agenda-Spitze heften"}
      aria-pressed={gepinnt}
      aria-label={gepinnt ? "Event losheften" : "Event anheften"}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 28,
        height: 28,
        padding: 0,
        border: gepinnt ? "1px solid #d97706" : "1px solid #d1d5db",
        borderRadius: 6,
        background: gepinnt ? "#fef3c7" : "transparent",
        color: gepinnt ? "#92400e" : "#6b7280",
        fontSize: 14,
        lineHeight: 1,
        cursor: "pointer",
        opacity: gepinnt ? 1 : 0.6,
        transition: "opacity 0.15s, background 0.15s, border-color 0.15s",
      }}
    >
      {gepinnt ? "📌" : "📍"}
    </button>
  );
}
