import { fmtDate } from "../../../../utils/date";

interface NextFreeDayWidgetProps {
  freierTag: string | null; // ISO date, already computed by caller
}

export function NextFreeDayWidget({ freierTag }: NextFreeDayWidgetProps) {
  if (!freierTag) return null;

  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 10 }}>🌤️ Nächster freier Tag</div>
      <div style={{ fontSize: 14 }}>{fmtDate(freierTag)}</div>
    </div>
  );
}
