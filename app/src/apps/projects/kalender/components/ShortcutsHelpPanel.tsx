import { useState } from "react";
import { KALENDER_SHORTCUTS } from "../services/ShortcutsService";

export function ShortcutsHelpPanel() {
  const [offen, setOffen] = useState(false);

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 12, padding: offen ? 10 : "6px 10px" }}>
      <button
        type="button"
        onClick={() => setOffen((v) => !v)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          background: "none",
          border: "none",
          padding: 0,
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
          color: "inherit",
        }}
      >
        <span>⌨️ Tastenkürzel</span>
        <span style={{ opacity: 0.6, fontSize: 11 }}>{offen ? "▲" : "▼"}</span>
      </button>

      {offen && (
        <div
          style={{
            marginTop: 8,
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 6,
          }}
        >
          {KALENDER_SHORTCUTS.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12 }}>
              <span
                style={{
                  display: "inline-block",
                  minWidth: 28,
                  textAlign: "center",
                  padding: "2px 6px",
                  borderRadius: 6,
                  border: "1px solid #e5e4e7",
                  background: "rgba(0,0,0,0.04)",
                  fontFamily: "monospace",
                  fontSize: 11,
                }}
              >
                {s.tasten}
              </span>
              <span style={{ opacity: 0.85 }}>{s.beschreibung}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
