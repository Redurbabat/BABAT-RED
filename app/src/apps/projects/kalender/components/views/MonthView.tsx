import type { DB, KalenderEvent } from "../../../../../database/schema";
import { monthMatrix, wochentagLabels } from "../../services/KalenderGridService";
import type { Feiertag } from "../../services/KalenderService";
import { EventChip } from "../EventChip";

interface MonthViewProps {
  db: DB;
  year: number;
  month: number;
  events: KalenderEvent[];
  holidays: Feiertag[];
  onDayClick: (dateIso: string) => void;
  onEventClick: (event: KalenderEvent) => void;
}

export function MonthView({ db, year, month, events, holidays, onDayClick, onEventClick }: MonthViewProps) {
  const weeks = monthMatrix(year, month, events, holidays);
  const weekdays = wochentagLabels();
  const categoryColor = (id: string) => db.kategorien.find((category) => category.id === id)?.color || "#c9a76a";

  return (
    <div className="calendar-month-scroll">
      <div className="calendar-month-grid" role="grid" aria-label="Monatskalender">
        <div className="calendar-month-weekdays" role="row">
          {weekdays.map((weekday) => <span key={weekday} role="columnheader">{weekday}</span>)}
        </div>
        {weeks.map((week, weekIndex) => (
          <div className="calendar-month-week" role="row" key={weekIndex}>
            {week.map((cell) => (
              <div
                key={cell.date}
                role="gridcell"
                className={[
                  "calendar-month-cell",
                  !cell.inMonth ? "is-outside" : "",
                  cell.isToday ? "is-today" : "",
                  cell.isWeekend ? "is-weekend" : "",
                ].filter(Boolean).join(" ")}
              >
                <button className="calendar-day-number" onClick={() => onDayClick(cell.date)} aria-label={`Termin am ${cell.date} erstellen`}>
                  <span>{Number(cell.date.slice(8, 10))}</span>
                  {cell.events.length > 0 && <em>{cell.events.length}</em>}
                </button>
                {cell.holidays.map((holiday) => <div className="calendar-holiday" key={holiday.id} title={holiday.title}>{holiday.title}</div>)}
                <div className="calendar-cell-events">
                  {cell.events.slice(0, 4).map((event) => (
                    <EventChip key={`${event.id}-${event.date}`} event={event} color={categoryColor(event.catId)} compact onClick={() => onEventClick(event)} />
                  ))}
                  {cell.events.length > 4 && <button className="calendar-more-events" onClick={() => onDayClick(cell.date)}>+{cell.events.length - 4} weitere</button>}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
