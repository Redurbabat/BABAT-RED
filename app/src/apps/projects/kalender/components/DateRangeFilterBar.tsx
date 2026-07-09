import type { CSSProperties } from "react";
import type { DatumsBereich } from "../services/DateRangeFilterService";

interface DateRangeFilterBarProps {
  bereich: DatumsBereich;
  onChange: (bereich: DatumsBereich) => void;
}

const inputStyle: CSSProperties = {
  borderRadius: 8,
  padding: "4px 8px",
  fontSize: 12,
  color: "inherit",
  background: "var(--panel-2)",
  border: "1px solid transparent",
};

export function DateRangeFilterBar({ bereich, onChange }: DateRangeFilterBarProps) {
  const { von, bis } = bereich;
  const aktiv = von !== null || bis !== null;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>📅</span>
      <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, opacity: 0.7 }}>
        von
        <input
          type="date"
          value={von ?? ""}
          onChange={(e) => onChange({ von: e.target.value || null, bis })}
          style={inputStyle}
        />
      </label>
      <label style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, opacity: 0.7 }}>
        bis
        <input
          type="date"
          value={bis ?? ""}
          onChange={(e) => onChange({ von, bis: e.target.value || null })}
          style={inputStyle}
        />
      </label>
      {aktiv && (
        <button
          onClick={() => onChange({ von: null, bis: null })}
          style={{
            borderRadius: 999,
            padding: "4px 10px",
            fontSize: 12,
            cursor: "pointer",
            color: "inherit",
            background: "var(--panel-2)",
            border: "1px solid transparent",
            opacity: 0.7,
          }}
        >
          Zurücksetzen
        </button>
      )}
    </div>
  );
}
