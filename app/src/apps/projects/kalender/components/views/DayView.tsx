import type { DB, KalenderEvent } from "../../../../../database/schema";
import { dayHourSlots } from "../../services/KalenderGridService";
import { EventChip } from "../EventChip";

interface DayViewProps {
  db: DB;
  dateIso: string;
  events: KalenderEvent[];
  onHourClick: (hour: number) => void;
  onEventClick: (event: KalenderEvent) => void;
}

export function DayView({ db, dateIso, events, onHourClick, onEventClick }: DayViewProps) {
  const { ganztags, stunden } = dayHourSlots(dateIso, events);

  function catColor(id: string) {
    return db.kategorien.find((k) => k.id === id)?.color || "var(--muted-c)";
  }

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, overflow: "hidden" }}>
      {ganztags.length > 0 && (
        <div style={{ padding: 8, borderBottom: "1px solid #e5e4e7", background: "var(--panel-2)" }}>
          <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4 }}>Ganztägig</div>
          {ganztags.map((e) => (
            <EventChip key={e.id} event={e} color={catColor(e.catId)} onClick={() => onEventClick(e)} />
          ))}
        </div>
      )}
      <div style={{ maxHeight: 640, overflowY: "auto" }}>
        {stunden.map((slot) => (
          <div
            key={slot.hour}
            onClick={() => onHourClick(slot.hour)}
            style={{
              display: "flex",
              gap: 8,
              minHeight: 44,
              padding: "4px 8px",
              borderBottom: "1px solid #e5e4e7",
              cursor: "pointer",
            }}
          >
            <div style={{ width: 44, flexShrink: 0, fontSize: 12, opacity: 0.6, paddingTop: 4 }}>
              {String(slot.hour).padStart(2, "0")}:00
            </div>
            <div style={{ flex: 1 }}>
              {slot.events.map((e) => (
                <EventChip key={e.id} event={e} color={catColor(e.catId)} onClick={() => onEventClick(e)} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
