import type { DB, KalenderEvent } from "../../../../../database/schema";
import { monthMatrix, wochentagLabels } from "../../services/KalenderGridService";
import { catColor, type Feiertag } from "../../services/KalenderService";
import { EventChip } from "../EventChip";

interface MonthViewProps {
  db: DB;
  year: number;
  month: number;
  events: KalenderEvent[];
  holidays: Feiertag[];
  onDayClick: (dateIso: string) => void;
  onEventClick: (event: KalenderEvent) => void;
  /** 500er #307: Termin per Drag auf einen anderen Tag verschieben. */
  onEventDrop?: (eventId: string, neuesDatum: string) => void;
}

export function MonthView({ db, year, month, events, holidays, onDayClick, onEventClick, onEventDrop }: MonthViewProps) {
  const weeks = monthMatrix(year, month, events, holidays);
  // Termine-Dichte (500er #303): dunkler = vollerer Tag, subtil hinter den Chips
  const maxDichte = Math.max(1, ...weeks.flat().map((z) => z.events.length));

  return (
    <div style={{ border: "1px solid #e5e4e7", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", background: "var(--panel-2)" }}>
        {wochentagLabels().map((w) => (
          <div key={w} style={{ padding: 6, textAlign: "center", fontSize: 12, fontWeight: 700, opacity: 0.7 }}>
            {w}
          </div>
        ))}
      </div>
      {weeks.map((week, wi) => (
        <div key={wi} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderTop: "1px solid #e5e4e7" }}>
          {week.map((zelle) => (
            <div
              key={zelle.date}
              onClick={() => onDayClick(zelle.date)}
              onDragOver={onEventDrop ? (ev) => { ev.preventDefault(); ev.dataTransfer.dropEffect = "move"; } : undefined}
              onDrop={onEventDrop ? (ev) => {
                ev.preventDefault();
                const id = ev.dataTransfer.getData("text/red-event-id");
                if (id) onEventDrop(id, zelle.date);
              } : undefined}
              style={{
                minHeight: 84,
                padding: 4,
                cursor: "pointer",
                opacity: zelle.inMonth ? 1 : 0.35,
                background: zelle.isToday
                  ? "var(--accent-a-10, rgba(56,189,248,0.12))"
                  : zelle.events.length > 0
                    ? `rgba(56,189,248,${(0.04 + 0.1 * (zelle.events.length / maxDichte)).toFixed(3)})`
                    : zelle.isWeekend ? "var(--panel-2)" : "transparent",
                borderRight: "1px solid #e5e4e7",
                overflow: "hidden",
              }}
            >
              <div style={{ fontSize: 12, fontWeight: zelle.isToday ? 800 : 500, marginBottom: 2 }}>
                {+zelle.date.slice(8, 10)}
              </div>
              {zelle.holidays.map((h) => (
                <div key={h.id} style={{ fontSize: 10, color: "#ef4444", marginBottom: 2 }} title={h.title}>
                  🎌 {h.title}
                </div>
              ))}
              {zelle.events.slice(0, 3).map((e) => (
                <EventChip
                  key={e.id}
                  event={e}
                  color={catColor(db, e.catId)}
                  compact
                  onClick={() => onEventClick(e)}
                  // Nur einfache eigene Termine ziehbar — Serien/verbundene nicht (#307)
                  draggable={!!onEventDrop && e.recur === "none" && db.kalender.some((k) => k.id === e.id)}
                />
              ))}
              {zelle.events.length > 3 && (
                <div style={{ fontSize: 10, opacity: 0.6 }}>+{zelle.events.length - 3} weitere</div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
