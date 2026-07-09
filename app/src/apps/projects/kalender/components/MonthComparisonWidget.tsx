import type { PeriodenVergleich } from "../services/PeriodComparisonService";

interface MonthComparisonWidgetProps {
  vergleich: PeriodenVergleich; // already computed by caller via comparePeriods(vorherigerMonat, aktuellerMonat, ...)
}

function differenzIcon(differenz: number): string {
  if (differenz > 0) return "📈";
  if (differenz < 0) return "📉";
  return "➡️";
}

function differenzText(differenz: number): string {
  if (differenz > 0) return `+${differenz}`;
  if (differenz < 0) return `${differenz}`;
  return "±0";
}

const statBlockStyle: React.CSSProperties = {
  border: "1px solid #e5e4e7",
  borderRadius: 16,
  padding: 16,
  flex: 1,
  textAlign: "center",
};

export function MonthComparisonWidget({ vergleich }: MonthComparisonWidgetProps) {
  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, padding: 16 }}>
      <h3 style={{ margin: "0 0 12px" }}>📅 Monatsvergleich</h3>
      <div style={{ display: "flex", gap: 12 }}>
        <div style={statBlockStyle}>
          <div style={{ fontSize: 13, opacity: 0.7 }}>{vergleich.labelA}</div>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{vergleich.gesamtA}</div>
        </div>
        <div style={statBlockStyle}>
          <div style={{ fontSize: 13, opacity: 0.7 }}>{vergleich.labelB}</div>
          <div style={{ fontSize: 28, fontWeight: 600 }}>{vergleich.gesamtB}</div>
        </div>
      </div>
      <div style={{ marginTop: 12, textAlign: "center", fontSize: 15 }}>
        {differenzIcon(vergleich.differenz)} {differenzText(vergleich.differenz)}
      </div>
    </div>
  );
}
