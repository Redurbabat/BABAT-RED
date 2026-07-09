import type { WochentagsBalken } from "../services/WeekdayDistributionService";

interface WeekdayDistributionWidgetProps {
  verteilung: WochentagsBalken[];
}

export function WeekdayDistributionWidget({ verteilung }: WeekdayDistributionWidgetProps) {
  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ margin: "0 0 12px" }}>📆 Wochentags-Verteilung</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {verteilung.map((eintrag) => (
          <div key={eintrag.tag} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ fontSize: 13, width: 28, flexShrink: 0 }}>{eintrag.kurzform}</div>
            <div
              style={{
                flex: 1,
                background: "#f2f1f4",
                borderRadius: 8,
                height: 14,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${eintrag.anteil}%`,
                  background: "#6c5ce7",
                  height: "100%",
                  borderRadius: 8,
                }}
              />
            </div>
            <div style={{ fontSize: 12, opacity: 0.7, width: 28, textAlign: "right" }}>
              {eintrag.anzahl}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
