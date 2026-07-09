import type { CSSProperties } from "react";

interface OrtHaeufigkeit {
  ort: string;
  anzahl: number;
}

interface FrequentLocationsWidgetProps {
  orte: OrtHaeufigkeit[]; // already computed/sorted by caller, descending, may be empty
  onSelect?: (ort: string) => void;
}

export function FrequentLocationsWidget({ orte, onSelect }: FrequentLocationsWidgetProps) {
  if (orte.length === 0) return null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>📍 Häufige Orte:</span>
      {orte.map(({ ort, anzahl }) => {
        const chipStyle: CSSProperties = {
          display: "inline-flex",
          alignItems: "center",
          borderRadius: 999,
          padding: "4px 10px",
          fontSize: 12,
          color: "inherit",
          background: "var(--panel-2)",
          border: "1px solid transparent",
        };
        if (!onSelect) {
          return (
            <span key={ort} style={chipStyle}>
              {ort} ({anzahl})
            </span>
          );
        }
        return (
          <button
            key={ort}
            onClick={() => onSelect(ort)}
            title={ort}
            style={{ ...chipStyle, cursor: "pointer" }}
          >
            {ort} ({anzahl})
          </button>
        );
      })}
    </div>
  );
}
