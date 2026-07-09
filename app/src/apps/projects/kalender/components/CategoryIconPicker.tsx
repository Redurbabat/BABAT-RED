import { KATEGORIE_ICON_VORSCHLAEGE } from "../services/CategoryIconService";

interface CategoryIconPickerProps {
  /** Aktuell gewähltes Icon der Kategorie, oder undefined = kein Icon. */
  value: string | undefined;
  /** Wird mit dem neuen Icon aufgerufen, oder mit undefined bei "Kein Icon". */
  onChange: (icon: string | undefined) => void;
}

/**
 * Reihe klickbarer Emoji-Icons zur Auswahl eines Kategorie-Icons (getrennt
 * von der Kategorie-/Event-Farbe) + Rücksetzen-Knopf ("Kein Icon").
 * Rein prop-getrieben, keine eigene Persistenz.
 */
export function CategoryIconPicker({ value, onChange }: CategoryIconPickerProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {KATEGORIE_ICON_VORSCHLAEGE.map((icon) => {
          const aktiv = value === icon;
          return (
            <button
              key={icon}
              type="button"
              onClick={() => onChange(icon)}
              title={icon}
              aria-label={`Icon ${icon} wählen`}
              aria-pressed={aktiv}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: aktiv ? "#2563eb33" : "transparent",
                cursor: "pointer",
                padding: 0,
                boxSizing: "border-box",
                fontSize: 17,
                lineHeight: "32px",
                textAlign: "center",
                border: aktiv ? "2px solid #2563eb" : "2px solid transparent",
                outline: "none",
                transition: "transform 0.12s ease, border-color 0.12s ease",
                transform: aktiv ? "scale(1.08)" : "scale(1)",
              }}
            >
              {icon}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => onChange(undefined)}
        disabled={!value}
        style={{
          alignSelf: "flex-start",
          fontSize: 12,
          padding: "4px 10px",
          borderRadius: 6,
          border: "1px solid #444",
          background: "transparent",
          color: value ? "#e5e7eb" : "#6b7280",
          cursor: value ? "pointer" : "default",
        }}
      >
        Kein Icon
      </button>
    </div>
  );
}

export default CategoryIconPicker;
