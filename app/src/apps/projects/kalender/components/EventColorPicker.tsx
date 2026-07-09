import { FARB_PALETTE } from "../services/EventColorOverrideService";

interface EventColorPickerProps {
  /** Aktuell gewählte Override-Farbe, oder undefined = Kategorie-Standard. */
  value: string | undefined;
  /** Wird mit der neuen Farbe aufgerufen, oder mit undefined bei "Zurücksetzen". */
  onChange: (farbe: string | undefined) => void;
}

/**
 * Reihe kleiner klickbarer Farb-Swatches zur manuellen Event-Farbwahl
 * (optionaler Override der Kategorie-Farbe) + Zurücksetzen-Knopf.
 * Rein prop-getrieben, keine eigene Persistenz.
 */
export function EventColorPicker({ value, onChange }: EventColorPickerProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {FARB_PALETTE.map((farbe) => {
          const aktiv = value === farbe;
          return (
            <button
              key={farbe}
              type="button"
              onClick={() => onChange(farbe)}
              title={farbe}
              aria-label={`Farbe ${farbe} wählen`}
              aria-pressed={aktiv}
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                background: farbe,
                cursor: "pointer",
                padding: 0,
                boxSizing: "border-box",
                border: aktiv ? "2px solid #ffffff" : "2px solid transparent",
                outline: aktiv ? "2px solid #2563eb" : "2px solid transparent",
                outlineOffset: 2,
                transition: "transform 0.12s ease, outline-color 0.12s ease",
                transform: aktiv ? "scale(1.08)" : "scale(1)",
              }}
            />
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
        Zurücksetzen
      </button>
    </div>
  );
}

export default EventColorPicker;
