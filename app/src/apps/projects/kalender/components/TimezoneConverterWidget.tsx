import { useState } from "react";
import {
  ZEITZONEN_OPTIONEN,
  konvertiereZeit,
} from "../services/TimezoneService";

export function TimezoneConverterWidget() {
  const [zeit, setZeit] = useState("12:00");
  const [vonIndex, setVonIndex] = useState(0);
  const [nachIndex, setNachIndex] = useState(6);

  const von = ZEITZONEN_OPTIONEN[vonIndex] ?? ZEITZONEN_OPTIONEN[0];
  const nach = ZEITZONEN_OPTIONEN[nachIndex] ?? ZEITZONEN_OPTIONEN[0];
  const ergebnis = konvertiereZeit(zeit, von.offsetStunden, nach.offsetStunden);

  const selectStyle: React.CSSProperties = {
    fontSize: 12,
    padding: "4px 8px",
    borderRadius: 8,
    background: "var(--panel-2)",
    border: "1px solid var(--border, rgba(128,128,128,0.25))",
    color: "inherit",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>
        🕓 Zeitzonen-Konverter
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        <input
          type="time"
          value={zeit}
          onChange={(e) => setZeit(e.target.value)}
          style={selectStyle}
        />

        <select
          value={vonIndex}
          onChange={(e) => setVonIndex(Number(e.target.value))}
          style={selectStyle}
        >
          {ZEITZONEN_OPTIONEN.map((opt, i) => (
            <option key={opt.label} value={i}>
              {opt.label}
            </option>
          ))}
        </select>

        <span style={{ opacity: 0.6 }}>→</span>

        <select
          value={nachIndex}
          onChange={(e) => setNachIndex(Number(e.target.value))}
          style={selectStyle}
        >
          {ZEITZONEN_OPTIONEN.map((opt, i) => (
            <option key={opt.label} value={i}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "6px 10px",
          borderRadius: 999,
          background: "var(--panel-2)",
          width: "fit-content",
        }}
      >
        <span style={{ fontSize: 11, opacity: 0.6 }}>{nach.label}</span>
        <span style={{ fontSize: 16, fontWeight: 700 }}>{ergebnis}</span>
      </div>
    </div>
  );
}
