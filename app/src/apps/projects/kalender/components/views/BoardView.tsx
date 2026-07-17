import { useMemo, type CSSProperties } from "react";
import { Clock3, MapPin, Plus, Repeat2 } from "lucide-react";
import type { DB, KalenderEvent } from "../../../../../database/schema";

/** Board-Ansicht (Notion-artiges Kanban): kommende Termine als Spalten je Kategorie.
 *  Rechnet nichts neu — nutzt die bereits expandierten/gefilterten Events aus KalenderView. */

const WEITERE_ID = "__weitere__";

interface BoardColumn {
  id: string;
  name: string;
  color: string;
  events: KalenderEvent[];
}

interface BoardViewProps {
  db: DB;
  events: KalenderEvent[];
  today: string;
  onEventClick: (event: KalenderEvent) => void;
  onNewInCategory: (catId: string) => void;
}

function cardDateLabel(dateIso: string, today: string): string {
  if (dateIso === today) return "Heute";
  return new Date(`${dateIso}T12:00:00`).toLocaleDateString("de-CH", { weekday: "short", day: "2-digit", month: "short" });
}

export function BoardView({ db, events, today, onEventClick, onNewInCategory }: BoardViewProps) {
  const columns = useMemo<BoardColumn[]>(() => {
    const upcoming = events
      .filter((event) => (event.endDate || event.date) >= today)
      .slice()
      .sort((a, b) => `${a.date}${a.time || ""}`.localeCompare(`${b.date}${b.time || ""}`));

    const byCat = new Map<string, KalenderEvent[]>();
    upcoming.forEach((event) => {
      const known = db.kategorien.some((category) => category.id === event.catId);
      const key = known ? event.catId : WEITERE_ID;
      const list = byCat.get(key) ?? [];
      list.push(event);
      byCat.set(key, list);
    });

    const cols: BoardColumn[] = db.kategorien.map((category) => ({
      id: category.id,
      name: category.name,
      color: category.color,
      events: byCat.get(category.id) ?? [],
    }));

    const weitere = byCat.get(WEITERE_ID);
    if (weitere && weitere.length) {
      cols.push({ id: WEITERE_ID, name: "Verbunden", color: "#8fa5ae", events: weitere });
    }
    return cols;
  }, [db.kategorien, events, today]);

  const total = columns.reduce((sum, column) => sum + column.events.length, 0);

  return (
    <div className="calendar-board" aria-label="Board-Ansicht nach Kategorie">
      <div className="calendar-board-scroll">
        {columns.map((column) => (
          <section key={column.id} className="calendar-board-column" style={{ "--category-color": column.color } as CSSProperties}>
            <header className="calendar-board-column-head">
              <span className="calendar-board-column-title"><i />{column.name}</span>
              <span className="calendar-board-column-count">{column.events.length}</span>
              {column.id !== WEITERE_ID && (
                <button
                  className="calendar-board-add"
                  onClick={() => onNewInCategory(column.id)}
                  aria-label={`Neuer Termin in ${column.name}`}
                  title={`Neuer Termin in ${column.name}`}
                >
                  <Plus size={13} />
                </button>
              )}
            </header>
            <div className="calendar-board-cards">
              {column.events.map((event) => (
                <button
                  key={`${event.id}-${event.date}`}
                  className="calendar-board-card"
                  onClick={() => onEventClick(event)}
                  style={{ "--event-color": column.color } as CSSProperties}
                  title={event.title}
                >
                  <span className="calendar-board-card-date">{cardDateLabel(event.date, today)}</span>
                  <strong>{event.title}</strong>
                  <div className="calendar-board-card-meta">
                    {event.time && <span><Clock3 size={11} />{event.time}{event.endTime ? `–${event.endTime}` : ""}</span>}
                    {event.ort && <span><MapPin size={11} />{event.ort}</span>}
                    {event.recur !== "none" && <span><Repeat2 size={11} />Serie</span>}
                  </div>
                </button>
              ))}
              {column.events.length === 0 && <p className="calendar-board-empty">Keine Termine</p>}
            </div>
          </section>
        ))}
      </div>
      {total === 0 && <p className="calendar-empty-state">Keine kommenden Termine im Board-Zeitraum.</p>}
    </div>
  );
}
