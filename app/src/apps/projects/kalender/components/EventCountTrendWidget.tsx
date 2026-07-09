import type { MonatsTrendPunkt } from "../services/EventCountTrendService";

/**
 * Kompakte Balken-Sparkline: Gesamt-Termin-Anzahl (alle Kategorien) je Monat
 * für die letzten 6 Monate.
 */
export function EventCountTrendWidget({ trend }: { trend: MonatsTrendPunkt[] }) {
  if (!trend || trend.length === 0) return null;

  const max = Math.max(1, ...trend.map((p) => p.anzahl));

  return (
    <div
      style={{
        background: "var(--bg-card, #181c24)",
        border: "1px solid var(--border, #2a2f3a)",
        borderRadius: 12,
        padding: "12px 14px",
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, opacity: 0.9 }}>
        📈 Termine der letzten 6 Monate
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 8,
          height: 64,
        }}
      >
        {trend.map((punkt, i) => {
          const hoehe = Math.max(3, Math.round((punkt.anzahl / max) * 48));
          return (
            <div
              key={i}
              title={`${punkt.monatsLabel}: ${punkt.anzahl} Termin(e)`}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                width: 28,
              }}
            >
              <div style={{ fontSize: 10, opacity: 0.7 }}>{punkt.anzahl}</div>
              <div
                style={{
                  width: 14,
                  height: hoehe,
                  borderRadius: 3,
                  background:
                    punkt.anzahl > 0
                      ? "var(--accent, #6d8cff)"
                      : "var(--border, #2a2f3a)",
                }}
              />
              <div style={{ fontSize: 10, opacity: 0.6 }}>{punkt.monatsLabel}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
