import type { CSSProperties } from "react";
import { Clock3, Focus } from "lucide-react";
import type { DB, KalenderEvent } from "../../../../../database/schema";
import { dayHourSlots } from "../../services/KalenderGridService";
import { longestFreeSlot } from "../../services/FreeTimeService";
import { EventChip } from "../EventChip";
import { iso } from "../../../../../utils/date";

interface DayViewProps {
  db: DB;
  dateIso: string;
  events: KalenderEvent[];
  onHourClick: (hour: number) => void;
  onEventClick: (event: KalenderEvent) => void;
}

export function DayView({ db, dateIso, events, onHourClick, onEventClick }: DayViewProps) {
  const { ganztags, stunden } = dayHourSlots(dateIso, events);
  const free = longestFreeSlot(events, dateIso);
  const now = new Date();
  const isToday = dateIso === iso(now);
  const categoryColor = (id: string) => db.kategorien.find((category) => category.id === id)?.color || "#c9a76a";

  return (
    <div className="calendar-day-view">
      <header className="calendar-day-summary">
        <div><Focus size={16} /><span>Größtes Fokusfenster</span><strong>{free ? `${free.from}–${free.to}` : "Vollständig belegt"}</strong></div>
        <div><Clock3 size={16} /><span>Geplante Termine</span><strong>{ganztags.length + stunden.reduce((sum, slot) => sum + slot.events.length, 0)}</strong></div>
      </header>

      {ganztags.length > 0 && (
        <section className="calendar-all-day">
          <span>Ganztägig</span>
          <div>{ganztags.map((event) => <EventChip key={`${event.id}-${event.date}`} event={event} color={categoryColor(event.catId)} onClick={() => onEventClick(event)} />)}</div>
        </section>
      )}

      <div className="calendar-day-timeline">
        {stunden.map((slot) => (
          <div key={slot.hour} className={`calendar-hour-slot${isToday && slot.hour === now.getHours() ? " is-current" : ""}`}>
            <button onClick={() => onHourClick(slot.hour)} aria-label={`Termin um ${slot.hour} Uhr erstellen`}>{String(slot.hour).padStart(2, "0")}:00</button>
            <div className="calendar-hour-events">
              {isToday && slot.hour === now.getHours() && (
                <span className="calendar-now-line" style={{ "--minute": (now.getMinutes() / 60) * 100 } as CSSProperties}><i /><em>Jetzt</em></span>
              )}
              {slot.events.map((event) => <EventChip key={`${event.id}-${event.date}`} event={event} color={categoryColor(event.catId)} onClick={() => onEventClick(event)} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
