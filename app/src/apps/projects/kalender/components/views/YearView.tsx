import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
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

export function YearView({ year, events, holidays, onMonthClick, onDayClick }: YearViewProps) {
  const months = yearMonths(year, events, holidays);
  const maxCount = Math.max(1, ...months.flatMap((entry) => entry.days.flat().map((day) => day.events.length)));

  return (
    <div className="calendar-year-grid">
      {months.map((entry) => (
        <section className="calendar-year-month" key={entry.month}>
          <button className="calendar-year-header" onClick={() => onMonthClick(entry.month)}>
            <span><strong>{entry.label}</strong><em>{entry.eventCount} Termine</em></span>
            <ArrowUpRight size={15} />
          </button>
          <div className="calendar-mini-month">
            {entry.days.flat().map((day) => (
              <button
                key={day.date}
                className={`${day.inMonth ? "" : "is-outside"}${day.isToday ? " is-today" : ""}${day.holidays.length ? " is-holiday" : ""}`}
                style={{ "--day-intensity": day.events.length / maxCount } as CSSProperties}
                onClick={() => onDayClick(day.date)}
                title={`${day.date}: ${day.events.length} Termine`}
              >
                {Number(day.date.slice(8, 10))}
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
