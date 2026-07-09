import type { KalenderEvent } from "../../../../database/schema";
import { fmtDate } from "../../../../utils/date";

interface CountdownWidgetProps {
  events: KalenderEvent[]; // already-expanded, upcoming occurrences, caller has sorted/filtered
  today: string; // ISO "YYYY-MM-DD", passed in by caller (do not compute `new Date()` yourself)
  max?: number; // how many countdowns to show, default 3
  onEventClick?: (event: KalenderEvent) => void;
}

function tageLabel(dateStr: string, today: string): string {
  const a = new Date(today + "T00:00:00");
  const b = new Date(dateStr + "T00:00:00");
  const diffMs = b.getTime() - a.getTime();
  const diffTage = Math.round(diffMs / 86400000);
  if (diffTage <= 0) return "Heute!";
  if (diffTage === 1) return "Morgen";
  return `in ${diffTage} Tagen`;
}

export function CountdownWidget({ events, today, max = 3, onEventClick }: CountdownWidgetProps) {
  const gezeigt = events.slice(0, max);

  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 10 }}>⏳ Countdown</div>
      {gezeigt.length === 0 ? (
        <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Keine anstehenden Termine</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {gezeigt.map((event) => (
            <button
              key={event.id}
              onClick={() => onEventClick?.(event)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                width: "100%",
                textAlign: "left",
                border: "none",
                background: "transparent",
                borderRadius: 8,
                padding: "6px 8px",
                cursor: onEventClick ? "pointer" : "default",
                color: "inherit",
              }}
            >
              <div style={{ overflow: "hidden" }}>
                <div
                  style={{
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    fontSize: 13,
                    fontWeight: 500,
                  }}
                >
                  {event.title}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted-c)" }}>{fmtDate(event.date)}</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, flexShrink: 0, whiteSpace: "nowrap" }}>
                {tageLabel(event.date, today)}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
