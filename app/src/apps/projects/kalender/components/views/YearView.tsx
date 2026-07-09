import type { KalenderEvent } from "../../../../../database/schema";
import { yearMonths } from "../../services/KalenderGridService";
import type { Feiertag } from "../../services/KalenderService";

interface YearViewProps {
  year: number;
  events: KalenderEvent[];
  holidays: Feiertag[];
  onMonthClick: (month: number) => void;
  onDayClick: (dateIso: string) => void;
}

function heat(count: number): string {
  if (count === 0) return "transparent";
  if (count === 1) return "rgba(56,189,248,0.25)";
  if (count <= 3) return "rgba(56,189,248,0.5)";
  return "rgba(56,189,248,0.85)";
}

export function YearView({ year, events, holidays, onMonthClick, onDayClick }: YearViewProps) {
  const months = yearMonths(year, events, holidays);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
      {months.map((m) => (
        <div key={m.month} style={{ border: "1px solid #e5e4e7", borderRadius: 12, padding: 10 }}>
          <div
            onClick={() => onMonthClick(m.month)}
            style={{ display: "flex", justifyContent: "space-between", cursor: "pointer", marginBottom: 6 }}
          >
            <strong style={{ fontSize: 13 }}>{m.label}</strong>
            {m.eventCount > 0 && <span style={{ fontSize: 11, opacity: 0.6 }}>{m.eventCount} Termine</span>}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
            {m.days.flat().map((z) => (
              <div
                key={z.date}
                onClick={(ev) => {
                  ev.stopPropagation();
                  onDayClick(z.date);
                }}
                title={z.date}
                style={{
                  aspectRatio: "1",
                  fontSize: 8,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  borderRadius: 3,
                  opacity: z.inMonth ? 1 : 0.25,
                  outline: z.isToday ? "1.5px solid #38bdf8" : undefined,
                  background: z.holidays.length ? "rgba(239,68,68,0.35)" : heat(z.events.length),
                }}
              >
                {+z.date.slice(8, 10)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
