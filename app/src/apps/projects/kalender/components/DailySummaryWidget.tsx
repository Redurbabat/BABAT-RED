interface DailySummaryWidgetProps {
  summary: string;
}

export function DailySummaryWidget({ summary }: DailySummaryWidgetProps) {
  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 10 }}>📝 Tages-Zusammenfassung</div>
      <div style={{ fontSize: 13, lineHeight: 1.5, opacity: 0.85 }}>{summary}</div>
    </div>
  );
}
