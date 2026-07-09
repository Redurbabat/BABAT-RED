import type { Feiertag } from "../services/KalenderService";
import { fmtDate } from "../../../../utils/date";

interface UpcomingHolidaysWidgetProps {
  holidays: Feiertag[]; // caller has already filtered to upcoming ones and sorted by date
  today: string; // ISO "YYYY-MM-DD", passed in by caller
  max?: number; // default 3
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

export function UpcomingHolidaysWidget({ holidays, today, max = 3 }: UpcomingHolidaysWidgetProps) {
  const gezeigt = holidays.slice(0, max);

  return (
    <div
      style={{
        border: "1px solid #e5e4e7",
        borderRadius: 16,
        padding: 16,
        background: "var(--panel-2)",
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 10 }}>🎌 Nächste Feiertage</div>
      {gezeigt.length === 0 ? (
        <div style={{ color: "var(--muted-c)", fontSize: 13 }}>Keine bevorstehenden Feiertage</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {gezeigt.map((holiday) => (
            <div
              key={holiday.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                padding: "6px 8px",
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
                  {holiday.title}
                </div>
                <div style={{ fontSize: 11, color: "var(--muted-c)" }}>{fmtDate(holiday.date)}</div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, flexShrink: 0, whiteSpace: "nowrap" }}>
                {tageLabel(holiday.date, today)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
