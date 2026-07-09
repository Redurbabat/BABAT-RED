import { formatMinuten } from "../services/TimeBudgetService";
import type { OrtZeitbudget } from "../services/TimeByLocationService";

interface TimeByLocationWidgetProps {
  budgets: OrtZeitbudget[]; // bereits absteigend sortiert vom Aufrufer
}

/** Zeigt die Termin-Zeit gebündelt nach Ort (`ort`-Feld), Top 10. */
export function TimeByLocationWidget({ budgets }: TimeByLocationWidgetProps) {
  if (budgets.length === 0) return null;

  const maxMinuten = budgets.reduce((max, b) => Math.max(max, b.minuten), 0) || 1;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        background: "var(--panel)",
        borderRadius: 12,
        padding: 14,
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>
        📍 Zeitbudget nach Ort
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {budgets.map((eintrag) => {
          const anteil = Math.max(0, Math.min(1, eintrag.minuten / maxMinuten));
          return (
            <div
              key={eintrag.ort}
              style={{ display: "flex", alignItems: "center", gap: 8 }}
            >
              <span
                style={{
                  fontSize: 12,
                  minWidth: 90,
                  flexShrink: 0,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
                title={eintrag.ort}
              >
                {eintrag.ort}
              </span>
              <div
                style={{
                  flex: 1,
                  height: 8,
                  borderRadius: 999,
                  background: "var(--panel-2)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${anteil * 100}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: "var(--accent, #6d8cff)",
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: 12,
                  opacity: 0.7,
                  flexShrink: 0,
                  minWidth: 48,
                  textAlign: "right",
                }}
              >
                {formatMinuten(eintrag.minuten)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
