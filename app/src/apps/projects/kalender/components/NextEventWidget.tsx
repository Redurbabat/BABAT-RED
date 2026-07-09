import type { KalenderEvent } from "../../../../database/schema";
import { fmtDate } from "../../../../utils/date";

interface NextEventWidgetProps {
  naechstesEvent: KalenderEvent | null; // already computed/sorted by caller (the single next upcoming event), may be null
  onClick?: (event: KalenderEvent) => void;
}

export function NextEventWidget({ naechstesEvent, onClick }: NextEventWidgetProps) {
  if (!naechstesEvent) return null;

  const details = [
    fmtDate(naechstesEvent.date),
    naechstesEvent.time || null,
    naechstesEvent.ort || null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      onClick={onClick ? () => onClick(naechstesEvent) : undefined}
      style={{
        border: "2px solid #38bdf8",
        borderRadius: 16,
        padding: 20,
        background: "var(--panel-2)",
        cursor: onClick ? "pointer" : "default",
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 600, color: "#38bdf8", marginBottom: 8 }}>
        ⏭️ Nächster Termin
      </div>
      <div
        style={{
          fontSize: 19,
          fontWeight: 700,
          marginBottom: 6,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {naechstesEvent.title}
      </div>
      {details && (
        <div style={{ fontSize: 13, color: "var(--muted-c)" }}>{details}</div>
      )}
    </div>
  );
}
