import type { CSSProperties } from "react";
import { CalendarDays, Clock3, MapPin, Pencil, Repeat2, Trash2 } from "lucide-react";
import type { DB, KalenderEvent } from "../../../../../database/schema";
import type { Feiertag } from "../../services/KalenderService";
import { fmtDate } from "../../../../../utils/date";

const RECUR_LABELS: Record<KalenderEvent["recur"], string> = {
  none: "",
  daily: "Täglich",
  weekly: "Wöchentlich",
  monthly: "Monatlich",
  yearly: "Jährlich",
};

const CONNECTED_PREFIXES = ["geb_", "ziel_", "erin_", "kreditrate_", "abo_", "wdk_", "pruefung_", "hausaufgabe_", "arzt_"];

interface AgendaViewProps {
  db: DB;
  upcoming: KalenderEvent[];
  past: KalenderEvent[];
  holidays: Feiertag[];
  onEdit: (event: KalenderEvent) => void;
  onDelete: (id: string) => void;
}

export function AgendaView({ db, upcoming, past, holidays, onEdit, onDelete }: AgendaViewProps) {
  const categoryColor = (id: string) => db.kategorien.find((category) => category.id === id)?.color || "#c9a76a";
  const categoryName = (id: string) => db.kategorien.find((category) => category.id === id)?.name || "Verbunden";
  const isConnected = (id: string) => CONNECTED_PREFIXES.some((prefix) => id.startsWith(prefix));

  return (
    <div className="calendar-agenda">
      <section className="calendar-agenda-section">
        <header><div><span>Nächste 365 Tage</span><h2>Anstehend</h2></div><strong>{upcoming.length}</strong></header>
        <div className="calendar-agenda-list">
          {upcoming.map((event) => (
            <article key={`${event.id}-${event.date}`} style={{ "--event-color": categoryColor(event.catId) } as CSSProperties}>
              <i />
              <time dateTime={event.date}><strong>{event.date.slice(8, 10)}</strong><span>{new Date(`${event.date}T12:00:00`).toLocaleDateString("de-CH", { month: "short" })}</span></time>
              <div className="calendar-agenda-copy">
                <h3>{event.title}</h3>
                <div>
                  {event.time && <span><Clock3 size={12} />{event.time}{event.endTime ? `–${event.endTime}` : ""}</span>}
                  {event.ort && <span><MapPin size={12} />{event.ort}</span>}
                  <span>{categoryName(event.catId)}</span>
                  {event.recur !== "none" && <span><Repeat2 size={12} />{RECUR_LABELS[event.recur]}</span>}
                </div>
              </div>
              <div className="calendar-agenda-actions">
                <button className="calendar-icon-action" onClick={() => onEdit(event)} aria-label={`${event.title} öffnen`} title="Termin öffnen"><Pencil size={14} /></button>
                {!isConnected(event.id) && <button className="calendar-icon-action danger" onClick={() => onDelete(event.id)} aria-label={`${event.title} löschen`} title="Termin löschen"><Trash2 size={14} /></button>}
              </div>
            </article>
          ))}
          {upcoming.length === 0 && holidays.length === 0 && <div className="calendar-empty-state">Keine anstehenden Termine.</div>}
        </div>
      </section>

      {holidays.length > 0 && (
        <section className="calendar-agenda-section compact">
          <header><div><span>Kalender</span><h2>Feiertage</h2></div><strong>{holidays.length}</strong></header>
          <div className="calendar-holiday-list">
            {holidays.map((holiday) => <div key={holiday.id}><CalendarDays size={14} /><span>{holiday.title}</span><time>{fmtDate(holiday.date)}</time></div>)}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section className="calendar-agenda-section muted">
          <header><div><span>Archivansicht</span><h2>Vergangen</h2></div><strong>{past.length}</strong></header>
          <div className="calendar-past-list">
            {past.slice(0, 12).map((event) => (
              <div key={event.id} style={{ "--event-color": categoryColor(event.catId) } as CSSProperties}>
                <i /><span>{event.title}</span><time>{fmtDate(event.date)}</time>
                <button className="calendar-icon-action danger" onClick={() => onDelete(event.id)} aria-label={`${event.title} löschen`} title="Termin löschen"><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
