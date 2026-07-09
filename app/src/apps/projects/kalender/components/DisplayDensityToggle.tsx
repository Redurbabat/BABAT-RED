import type { Anzeigedichte } from "../services/DisplayDensityService";

interface DisplayDensityToggleProps {
  dichte: Anzeigedichte;
  onChange: (dichte: Anzeigedichte) => void;
}

const OPTIONEN: { wert: Anzeigedichte; label: string }[] = [
  { wert: "kompakt", label: "Kompakt" },
  { wert: "komfortabel", label: "Komfortabel" },
  { wert: "barrierefrei", label: "Barrierefrei" },
];

export function DisplayDensityToggle({ dichte, onChange }: DisplayDensityToggleProps) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      {OPTIONEN.map((opt) => {
        const aktiv = opt.wert === dichte;
        return (
          <button
            key={opt.wert}
            onClick={() => onChange(opt.wert)}
            title={opt.label}
            style={{
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 12,
              cursor: "pointer",
              color: "inherit",
              background: aktiv ? "#38bdf833" : "var(--panel-2)",
              border: aktiv ? "1px solid #38bdf8" : "1px solid transparent",
              opacity: aktiv ? 1 : 0.6,
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
