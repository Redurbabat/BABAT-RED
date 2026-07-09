type EnergieLevel = "hoch" | "mittel" | "niedrig";

interface EnergyLegendWidgetProps {
  energieProStunde: EnergieLevel[]; // 24 entries, index = hour
}

const FARBE: Record<EnergieLevel, string> = {
  hoch: "#22c55e",
  mittel: "#f59e0b",
  niedrig: "#94a3b8",
};

const ACHSEN_STUNDEN = [0, 6, 12, 18, 23];

export function EnergyLegendWidget({ energieProStunde }: EnergyLegendWidgetProps) {
  return (
    <div
      style={{
        borderRadius: 12,
        padding: 12,
        background: "var(--panel-2)",
        border: "1px solid transparent",
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
        ⚡ Energiekurve heute
      </div>
      <div style={{ display: "flex", gap: 2, height: 28 }}>
        {energieProStunde.map((level, stunde) => (
          <div
            key={stunde}
            title={`${String(stunde).padStart(2, "0")}:00 — ${level}`}
            style={{
              flex: 1,
              background: FARBE[level],
              borderRadius: 3,
              opacity: 0.9,
            }}
          />
        ))}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 4,
          fontSize: 10,
          opacity: 0.6,
        }}
      >
        {ACHSEN_STUNDEN.map((stunde) => (
          <span key={stunde}>{String(stunde).padStart(2, "0")}</span>
        ))}
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 8, fontSize: 11, opacity: 0.75 }}>
        {(Object.keys(FARBE) as EnergieLevel[]).map((level) => (
          <span key={level} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: FARBE[level],
                display: "inline-block",
              }}
            />
            {level}
          </span>
        ))}
      </div>
    </div>
  );
}
