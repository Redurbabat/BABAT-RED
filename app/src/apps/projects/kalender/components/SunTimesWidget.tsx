interface SunTimesWidgetProps {
  aufgang: string; // "HH:MM"
  untergang: string; // "HH:MM"
}

export function SunTimesWidget({ aufgang, untergang }: SunTimesWidgetProps) {
  return (
    <div
      style={{
        borderRadius: 12,
        padding: 10,
        background: "var(--panel-2)",
        display: "flex",
        gap: 16,
        fontSize: 13,
      }}
    >
      <span>🌅 Aufgang {aufgang}</span>
      <span>🌇 Untergang {untergang}</span>
    </div>
  );
}
