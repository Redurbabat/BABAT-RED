import type { DB, KalenderEvent } from "../../../../../database/schema";
import { weekDays, wochentagLabels } from "../../services/KalenderGridService";
import type { Feiertag } from "../../services/KalenderService";
import { EventChip } from "../EventChip";

interface WeekViewProps {
  db: DB;
  dateIso: string;
  events: KalenderEvent[];
  holidays: Feiertag[];
  onDayClick: (dateIso: string) => void;
  onEventClick: (event: KalenderEvent) => void;
}

export function WeekView({ db, dateIso, events, holidays, onDayClick, onEventClick }: WeekViewProps) {
  const days = weekDays(dateIso, events, holidays);
  const weekdays = wochentagLabels();
  const categoryColor = (id: string) => db.kategorien.find((category) => category.id === id)?.color || "#e0404d";

  return (
    <div className="calendar-week-scroll">
      <div className="calendar-week-grid">
        {days.map((cell, index) => (
          <section key={cell.date} className={`calendar-week-day${cell.isToday ? " is-today" : ""}${cell.isWeekend ? " is-weekend" : ""}`}>
            <button className="calendar-week-header" onClick={() => onDayClick(cell.date)}>
              <span>{weekdays[index]}</span>
              <strong>{cell.date.slice(8, 10)}</strong>
              <em>{new Date(`${cell.date}T12:00:00`).toLocaleDateString("de-CH", { month: "short" })}</em>
            </button>
            {cell.holidays.map((holiday) => <div className="calendar-holiday" key={holiday.id}>{holiday.title}</div>)}
            <div className="calendar-week-events">
              {cell.events.map((event) => (
                <EventChip key={`${event.id}-${event.date}`} event={event} color={categoryColor(event.catId)} onClick={() => onEventClick(event)} />
              ))}
              {cell.events.length === 0 && <button className="calendar-week-empty" onClick={() => onDayClick(cell.date)}>Freie Zeit</button>}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
