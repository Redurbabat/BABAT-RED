import { useState } from "react";
import type { CSSProperties } from "react";
import type { Meilenstein } from "../services/CustomMilestoneService";
import { tageBisZiel } from "../services/CustomMilestoneService";

interface CustomMilestoneWidgetProps {
  meilensteine: Meilenstein[];
  heute: string; // ISO-Datum (YYYY-MM-DD)
  onAdd: (name: string, datum: string) => void;
  onRemove: (id: string) => void;
}

/**
 * RED Kalender — "Eigener Meilenstein"-Countdown. Lässt frei benannte
 * Ziel-Daten anlegen ("Rente in 3200 Tagen", persönliche Ziele u. Ä.),
 * unabhängig von Kalender-Events. Muster/Stil wie `RecentEventsWidget.tsx`.
 */
export function CustomMilestoneWidget({
  meilensteine,
  heute,
  onAdd,
  onRemove,
}: CustomMilestoneWidgetProps) {
  const [name, setName] = useState("");
  const [datum, setDatum] = useState("");

  const rowStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    padding: "6px 10px",
    borderRadius: 8,
    background: "var(--panel-2)",
    fontSize: 13,
  };

  const inputStyle: CSSProperties = {
    borderRadius: 6,
    border: "1px solid var(--border, #444)",
    padding: "4px 8px",
    fontSize: 13,
    background: "var(--panel)",
    color: "inherit",
  };

  function handleAdd() {
    const trimmedName = name.trim();
    if (!trimmedName || !datum) return;
    onAdd(trimmedName, datum);
    setName("");
    setDatum("");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span style={{ fontSize: 12, opacity: 0.7 }}>🎯 Eigene Meilensteine</span>

      {meilensteine.length === 0 ? (
        <span style={{ fontSize: 12, opacity: 0.6 }}>
          Noch kein eigener Meilenstein angelegt.
        </span>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {meilensteine.map((m) => {
            const tage = tageBisZiel(m.datum, heute);
            const label =
              tage > 0
                ? `noch ${tage} Tag${tage === 1 ? "" : "e"}`
                : tage === 0
                ? "heute"
                : `vor ${Math.abs(tage)} Tag${Math.abs(tage) === 1 ? "" : "en"}`;
            return (
              <div key={m.id} style={rowStyle}>
                <span>
                  {m.name} — <strong>{label}</strong>
                </span>
                <button
                  onClick={() => onRemove(m.id)}
                  title="Meilenstein entfernen"
                  style={{
                    background: "transparent",
                    border: "none",
                    color: "inherit",
                    cursor: "pointer",
                    opacity: 0.7,
                  }}
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Name (z. B. Rente)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ ...inputStyle, flex: "1 1 140px" }}
        />
        <input
          type="date"
          value={datum}
          onChange={(e) => setDatum(e.target.value)}
          style={inputStyle}
        />
        <button
          onClick={handleAdd}
          disabled={!name.trim() || !datum}
          style={{
            borderRadius: 6,
            border: "none",
            padding: "4px 10px",
            fontSize: 13,
            background: "var(--accent, #6c8cff)",
            color: "#fff",
            cursor: name.trim() && datum ? "pointer" : "not-allowed",
            opacity: name.trim() && datum ? 1 : 0.6,
          }}
        >
          + Hinzufügen
        </button>
      </div>
    </div>
  );
}
