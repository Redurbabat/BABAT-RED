import type { DB, KalenderEvent } from "../../../../../database/schema";
import { dayHourSlots } from "../../services/KalenderGridService";
import { catColor } from "../../services/KalenderService";
import { longestFreeSlot } from "../../services/FreeTimeService";
import { EventChip } from "../EventChip";

interface DayViewProps {
  db: DB;
  dateIso: string;
  events: KalenderEvent[];
  onHourClick: (hour: number) => void;
  onEventClick: (event: KalenderEvent) => void;
  /** 500er #306: Fokus-Block in die längste freie Lücke einplanen. */
  onFokusBlock?: (from: string, to: string) => void;
}

export function DayView({ db, dateIso, events, onHourClick, onEventClick, onFokusBlock }: DayViewProps) {
  const { ganztags, stunden } = dayHourSlots(dateIso, events);
  const freieZeit = longestFreeSlot(events, dateIso);

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, overflow: "hidden" }}>
      {freieZeit && (
        <div style={{ padding: "6px 8px", fontSize: 12, opacity: 0.7, borderBottom: "1px solid #e5e4e7", display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <span>🟢 Längste freie Zeit: {freieZeit.from} – {freieZeit.to}</span>
          {onFokusBlock && (
            <button
              style={{ fontSize: 11 }}
              title="Fokus-Block in diese Lücke legen — danach im Fokus-Modul den Timer starten"
              onClick={() => onFokusBlock(freieZeit.from, freieZeit.to)}
              data-e2e="fokus-block"
            >🎯 Fokus-Block einplanen</button>
          )}
        </div>
      )}
      {ganztags.length > 0 && (
        <div style={{ padding: 8, borderBottom: "1px solid #e5e4e7", background: "var(--panel-2)" }}>
          <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 4 }}>Ganztägig</div>
          {ganztags.map((e) => (
            <EventChip key={e.id} event={e} color={catColor(db, e.catId)} onClick={() => onEventClick(e)} />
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
                <EventChip key={e.id} event={e} color={catColor(db, e.catId)} onClick={() => onEventClick(e)} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
