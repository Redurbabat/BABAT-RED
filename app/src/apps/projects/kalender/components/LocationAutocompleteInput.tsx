import { useState } from "react";
import type { OrtHaeufigkeit } from "../services/HaeufigeOrteService";
import { filtereOrtsVorschlaege } from "../services/LocationAutocompleteService";

interface LocationAutocompleteInputProps {
  value: string;
  alleOrte: OrtHaeufigkeit[];
  onChange: (ort: string) => void;
}

/**
 * Ortsfeld mit Autocomplete: schlägt beim Tippen bereits verwendete Orte vor
 * (aus `haeufigeOrte`), Klick auf einen Vorschlag füllt das Feld.
 */
export function LocationAutocompleteInput({
  value,
  alleOrte,
  onChange,
}: LocationAutocompleteInputProps) {
  const [offen, setOffen] = useState(false);

  const vorschlaege = filtereOrtsVorschlaege(alleOrte, value, 5);
  const zeigeDropdown = offen && vorschlaege.length > 0;

  function waehle(ort: string) {
    onChange(ort);
    setOffen(false);
  }

  return (
    <div style={{ position: "relative" }}>
      <input
        placeholder="📍 Ort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setOffen(true)}
        onBlur={() => {
          // Timeout, damit ein Klick auf einen Vorschlag zuerst registriert wird.
          setTimeout(() => setOffen(false), 150);
        }}
        style={{ width: "100%", boxSizing: "border-box" }}
      />
      {zeigeDropdown && (
        <ul
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            zIndex: 20,
            margin: "2px 0 0",
            padding: 0,
            listStyle: "none",
            background: "var(--bg, #1e1e1e)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 6,
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            maxHeight: 180,
            overflowY: "auto",
          }}
        >
          {vorschlaege.map((ort) => (
            <li key={ort}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => waehle(ort)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "6px 10px",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                📍 {ort}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
