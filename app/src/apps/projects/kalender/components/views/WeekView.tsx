import type { DB, KalenderEvent } from "../../../../../database/schema";
import { weekDays, wochentagLabels } from "../../services/KalenderGridService";
import type { Feiertag } from "../../services/KalenderService";
import { EventChip } from "../EventChip";
import { fmtDate } from "../../../../../utils/date";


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
  // 500er #322: Spalten folgen der Wochenstart-Einstellung (im Render lesen, nicht beim Import)
  const WOCHENTAGE = wochentagLabels();

  function catColor(id: string) {
    return db.kategorien.find((k) => k.id === id)?.color || "var(--muted-c)";
  }

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)" }}>
        {days.map((zelle, i) => (
          <div
            key={zelle.date}
            onClick={() => onDayClick(zelle.date)}
            style={{
              minHeight: 220,
              padding: 8,
              cursor: "pointer",
              borderRight: i < 6 ? "1px solid #e5e4e7" : undefined,
              background: zelle.isToday ? "var(--accent-a-10, rgba(56,189,248,0.12))" : zelle.isWeekend ? "var(--panel-2)" : "transparent",
            }}
          >
            <div style={{ fontSize: 11, opacity: 0.7 }}>{WOCHENTAGE[i]}</div>
            <div style={{ fontSize: 16, fontWeight: zelle.isToday ? 800 : 600, marginBottom: 6 }}>
              {fmtDate(zelle.date)}
            </div>
            {zelle.holidays.map((h) => (
              <div key={h.id} style={{ fontSize: 11, color: "#ef4444", marginBottom: 4 }} title={h.title}>
                🎌 {h.title}
              </div>
            ))}
            {zelle.events.map((e) => (
              <EventChip key={e.id} event={e} color={catColor(e.catId)} onClick={() => onEventClick(e)} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
