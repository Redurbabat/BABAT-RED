import { ArrowUpRight, Hourglass } from "lucide-react";
import type { KalenderEvent } from "../../../../database/schema";
import { fmtDate } from "../../../../utils/date";

interface CountdownWidgetProps {
  events: KalenderEvent[];
  today: string;
  max?: number;
  onEventClick?: (event: KalenderEvent) => void;
}

function dayLabel(date: string, today: string): string {
  const start = new Date(`${today}T00:00:00`);
  const target = new Date(`${date}T00:00:00`);
  const days = Math.round((target.getTime() - start.getTime()) / 86_400_000);
  if (days <= 0) return "Heute";
  if (days === 1) return "Morgen";
  return `In ${days} Tagen`;
}

export function CountdownWidget({ events, today, max = 4, onEventClick }: CountdownWidgetProps) {
  const visible = events.slice(0, max);
  return (
    <section className="calendar-insight-panel calendar-countdown">
      <header><Hourglass size={15} /><div><span>Countdown</span><strong>Nächste Fixpunkte</strong></div></header>
      <div>
        {visible.map((event) => (
          <button key={`${event.id}-${event.date}`} onClick={() => onEventClick?.(event)}>
            <span><strong>{event.title}</strong><em>{fmtDate(event.date)}{event.time ? ` · ${event.time}` : ""}</em></span>
            <i>{dayLabel(event.date, today)}</i>
            <ArrowUpRight size={13} />
          </button>
        ))}
        {visible.length === 0 && <p>Keine anstehenden Termine.</p>}
      </div>
    </section>
  );
}
