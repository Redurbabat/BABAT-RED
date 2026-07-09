interface KategorieZeitbudget {
  catId: string;
  name: string;
  color: string;
  minuten: number;
}

interface TimeBudgetWidgetProps {
  budget: KategorieZeitbudget[]; // bereits absteigend sortiert vom Aufrufer
  formatMinuten: (min: number) => string;
}

export function TimeBudgetWidget({ budget, formatMinuten }: TimeBudgetWidgetProps) {
  const maxMinuten = budget.reduce((max, b) => Math.max(max, b.minuten), 0) || 1;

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
        ⏱️ Zeitbudget nach Kategorie
      </div>
      {budget.length === 0 ? (
        <div style={{ fontSize: 12, opacity: 0.55 }}>
          Keine Zeitdaten für diesen Zeitraum
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {budget.map((eintrag) => {
            const anteil = Math.max(0, Math.min(1, eintrag.minuten / maxMinuten));
            return (
              <div
                key={eintrag.catId}
                style={{ display: "flex", alignItems: "center", gap: 8 }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: eintrag.color,
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    fontSize: 12,
                    minWidth: 90,
                    flexShrink: 0,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                  title={eintrag.name}
                >
                  {eintrag.name}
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
                      background: eintrag.color,
                    }}
                  />
                </div>
                <span style={{ fontSize: 12, opacity: 0.7, flexShrink: 0, minWidth: 48, textAlign: "right" }}>
                  {formatMinuten(eintrag.minuten)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
