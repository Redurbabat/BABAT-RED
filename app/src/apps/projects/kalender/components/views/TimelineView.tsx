import { useMemo, type CSSProperties } from "react";
import { Clock3, MapPin, Repeat2 } from "lucide-react";
import type { DB, KalenderEvent } from "../../../../../database/schema";

/** Timeline-Ansicht (Notion-artige Gantt-Zeitachse): kommende Termine auf einer
 *  horizontalen Zeitachse, je Kategorie eine Spur, Balkenbreite = Termindauer.
 *  Rechnet nichts neu — nutzt die bereits expandierten/gefilterten Events
 *  (visibleEvents) sowie den in KalenderView berechneten Bereich (from…to). */

const WEITERE_ID = "__weitere__";
const DAY_W = 34; // px pro Tag
const ROW_H = 26; // px pro Balken-Zeile innerhalb einer Kategorie-Spur
const LANE_PAD = 7; // vertikaler Innenabstand einer Spur
const BAR_MIN_W = 30; // Mindestbreite eines Balkens (Ein-Tages-Termin)

interface PlacedEvent {
  event: KalenderEvent;
  row: number;
  left: number;
  width: number;
}

interface TimelineLane {
  id: string;
  name: string;
  color: string;
  rows: number;
  placed: PlacedEvent[];
}

interface TimelineViewProps {
  db: DB;
  events: KalenderEvent[];
  today: string;
  from: string;
  to: string;
  onEventClick: (event: KalenderEvent) => void;
}

/** Ganztages-Differenz zweier ISO-Tage (T12:00 vermeidet DST-/Zeitzonen-Kanten). */
function dayIndex(dateIso: string, from: string): number {
  const start = new Date(`${from}T12:00:00`).getTime();
  const target = new Date(`${dateIso}T12:00:00`).getTime();
  return Math.round((target - start) / 86_400_000);
}

function laneHeight(lane: TimelineLane): number {
  return lane.rows * ROW_H + LANE_PAD * 2;
}

/** Intervall-Packung: überlappende Balken einer Spur wandern in Unterzeilen. */
function packLane(id: string, name: string, color: string, events: KalenderEvent[], from: string, totalDays: number): TimelineLane {
  const sorted = [...events].sort(
    (a, b) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || ""),
  );
  const rowEnds: number[] = [];
  const placed: PlacedEvent[] = [];
  sorted.forEach((event) => {
    const startIdx = Math.max(0, dayIndex(event.date, from));
    const rawEnd = dayIndex(event.endDate || event.date, from);
    const endIdx = Math.min(totalDays - 1, Math.max(startIdx, rawEnd));
    let row = rowEnds.findIndex((end) => startIdx > end);
    if (row === -1) {
      row = rowEnds.length;
      rowEnds.push(endIdx);
    } else {
      rowEnds[row] = endIdx;
    }
    const spanDays = endIdx - startIdx + 1;
    placed.push({
      event,
      row,
      left: startIdx * DAY_W + 1,
      width: Math.max(BAR_MIN_W, spanDays * DAY_W - 2),
    });
  });
  return { id, name, color, rows: Math.max(1, rowEnds.length), placed };
}

export function TimelineView({ db, events, today, from, to, onEventClick }: TimelineViewProps) {
  const totalDays = Math.max(1, dayIndex(to, from) + 1);
  const totalWidth = totalDays * DAY_W;
  const todayIdx = dayIndex(today, from);

  const days = useMemo(
    () =>
      Array.from({ length: totalDays }, (_, idx) => {
        const date = new Date(`${from}T12:00:00`);
        date.setDate(date.getDate() + idx);
        return { idx, dom: date.getDate(), dow: date.getDay(), date };
      }),
    [from, totalDays],
  );

  const monthSegments = useMemo(() => {
    const segments: { key: string; label: string; left: number; width: number }[] = [];
    days.forEach((day) => {
      const key = `${day.date.getFullYear()}-${day.date.getMonth()}`;
      const last = segments[segments.length - 1];
      if (last && last.key === key) last.width += DAY_W;
      else segments.push({ key, label: day.date.toLocaleDateString("de-CH", { month: "long", year: "numeric" }), left: day.idx * DAY_W, width: DAY_W });
    });
    return segments;
  }, [days]);

  const lanes = useMemo<TimelineLane[]>(() => {
    const byCat = new Map<string, KalenderEvent[]>();
    events.forEach((event) => {
      const known = db.kategorien.some((category) => category.id === event.catId);
      const key = known ? event.catId : WEITERE_ID;
      const list = byCat.get(key) ?? [];
      list.push(event);
      byCat.set(key, list);
    });

    const result: TimelineLane[] = [];
    db.kategorien.forEach((category) => {
      const list = byCat.get(category.id);
      if (list && list.length) result.push(packLane(category.id, category.name, category.color, list, from, totalDays));
    });
    const weitere = byCat.get(WEITERE_ID);
    if (weitere && weitere.length) result.push(packLane(WEITERE_ID, "Verbunden", "#8fa5ae", weitere, from, totalDays));
    return result;
  }, [db.kategorien, events, from, totalDays]);

  const total = lanes.reduce((sum, lane) => sum + lane.placed.length, 0);

  if (total === 0) {
    return <div className="calendar-timeline-empty calendar-empty-state">Keine kommenden Termine im Timeline-Zeitraum.</div>;
  }

  return (
    <div className="calendar-timeline" aria-label="Timeline-Ansicht nach Kategorie">
      <div className="calendar-timeline-rail">
        <div className="calendar-timeline-rail-head" aria-hidden="true" />
        {lanes.map((lane) => (
          <div key={lane.id} className="calendar-timeline-rail-row" style={{ height: laneHeight(lane), "--category-color": lane.color } as CSSProperties}>
            <i />
            <span>{lane.name}</span>
            <strong>{lane.placed.length}</strong>
          </div>
        ))}
      </div>

      <div className="calendar-timeline-scroll">
        <div className="calendar-timeline-canvas" style={{ width: totalWidth }}>
          <div className="calendar-timeline-header">
            <div className="calendar-timeline-months">
              {monthSegments.map((segment) => (
                <span key={segment.key} style={{ left: segment.left, width: segment.width }}>{segment.label}</span>
              ))}
            </div>
            <div className="calendar-timeline-days">
              {days.map((day) => (
                <div
                  key={day.idx}
                  className={`calendar-timeline-day${day.dow === 0 || day.dow === 6 ? " weekend" : ""}${day.idx === todayIdx ? " is-today" : ""}`}
                  style={{ width: DAY_W }}
                >
                  <b>{day.date.toLocaleDateString("de-CH", { weekday: "narrow" })}</b>
                  <span>{day.dom}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="calendar-timeline-grid" aria-hidden="true">
            {days.map((day) =>
              day.dow === 0 || day.dow === 6 ? (
                <div key={day.idx} className="calendar-timeline-weekend" style={{ left: day.idx * DAY_W, width: DAY_W }} />
              ) : null,
            )}
            {todayIdx > 0 && <div className="calendar-timeline-nowline" style={{ left: todayIdx * DAY_W }} />}
          </div>

          <div className="calendar-timeline-lanes">
            {lanes.map((lane) => (
              <div key={lane.id} className="calendar-timeline-lane" style={{ height: laneHeight(lane) }}>
                {lane.placed.map((item) => {
                  const event = item.event;
                  const dateLabel = new Date(`${event.date}T12:00:00`).toLocaleDateString("de-CH", { weekday: "short", day: "2-digit", month: "short" });
                  const tooltip = [
                    event.title,
                    dateLabel,
                    event.time ? `${event.time}${event.endTime ? `–${event.endTime}` : ""}` : "Ganztägig",
                    event.ort,
                  ]
                    .filter(Boolean)
                    .join(" · ");
                  return (
                    <button
                      key={`${event.id}-${event.date}`}
                      className="calendar-timeline-bar"
                      style={{ left: item.left, width: item.width, top: LANE_PAD + item.row * ROW_H, "--event-color": lane.color } as CSSProperties}
                      onClick={() => onEventClick(event)}
                      title={tooltip}
                    >
                      <span className="calendar-timeline-bar-label">
                        {event.time && <em>{event.time}</em>}
                        <strong>{event.title}</strong>
                      </span>
                      <span className="calendar-timeline-bar-meta" aria-hidden="true">
                        {event.ort && <MapPin size={10} />}
                        {event.recur !== "none" && <Repeat2 size={10} />}
                        {!event.time && event.endDate && event.endDate !== event.date && <Clock3 size={10} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
