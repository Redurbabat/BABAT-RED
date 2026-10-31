import { useMemo, useState, type CSSProperties } from "react";
import { ArrowDownUp, CalendarDays, Clock3, Layers, MapPin, Pencil, Repeat2, Trash2 } from "lucide-react";
import type { DB, KalenderEvent } from "../../../../../database/schema";
import type { Feiertag } from "../../services/KalenderService";
import { EVENT_PRIOS, toggleEventErledigt, toggleChecklistItem } from "../../services/KalenderService";
import { useDB } from "../../../../../hooks/useDB";
import { fmtDate } from "../../../../../utils/date";
import { terminFarbe, terminStatus } from "../../services/KalenderEventDetails";
import { kalenderPins, sortiereMitPinsZuerst } from "../../services/KalenderSchnellzugriff";

const RECUR_LABELS: Record<KalenderEvent["recur"], string> = {
  none: "",
  daily: "Täglich",
  weekly: "Wöchentlich",
  monthly: "Monatlich",
  yearly: "Jährlich",
};

const CONNECTED_PREFIXES = ["geb_", "ziel_", "erin_", "kreditrate_", "abo_", "wdk_", "pruefung_", "hausaufgabe_", "arzt_"];

type AgendaSort = "datum" | "kategorie" | "prio";
type AgendaGroup = "keine" | "tag" | "kategorie" | "monat";

const SORT_KEY = "redOs.calendarAgendaSort";
const GROUP_KEY = "redOs.calendarAgendaGroup";

const SORT_OPTIONS: { id: AgendaSort; label: string }[] = [
  { id: "datum", label: "Datum" },
  { id: "kategorie", label: "Kategorie" },
  { id: "prio", label: "Priorität" },
];
/** Prioritäts-Rang für die Sortierung (hoch zuerst; ohne Priorität ans Ende). */
const PRIO_RANG: Record<string, number> = { hoch: 0, mittel: 1, niedrig: 2, "": 3 };
const GROUP_OPTIONS: { id: AgendaGroup; label: string }[] = [
  { id: "keine", label: "Keine" },
  { id: "tag", label: "Tag" },
  { id: "kategorie", label: "Kategorie" },
  { id: "monat", label: "Monat" },
];

function readPref<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw && (allowed as readonly string[]).includes(raw) ? (raw as T) : fallback;
  } catch {
    return fallback;
  }
}

interface AgendaGroupBucket {
  key: string;
  label: string;
  color: string;
  events: KalenderEvent[];
}

interface AgendaViewProps {
  db: DB;
  upcoming: KalenderEvent[];
  past: KalenderEvent[];
  holidays: Feiertag[];
  onEdit: (event: KalenderEvent) => void;
  onDelete: (id: string) => void;
}

export function AgendaView({ db, upcoming, past, holidays, onEdit, onDelete }: AgendaViewProps) {
  const [, update] = useDB();
  const [sort, setSort] = useState<AgendaSort>(() => readPref(SORT_KEY, ["datum", "kategorie", "prio"] as const, "datum"));
  const [group, setGroup] = useState<AgendaGroup>(() => readPref(GROUP_KEY, ["keine", "tag", "kategorie", "monat"] as const, "keine"));
  const [nurOffen, setNurOffen] = useState(() => { try { return localStorage.getItem("redOs.calendarAgendaNurOffen") === "1"; } catch { return false; } });

  const categoryColor = (id: string) => db.kategorien.find((category) => category.id === id)?.color || "#e0404d";
  const categoryName = (id: string) => db.kategorien.find((category) => category.id === id)?.name || "Verbunden";
  const isConnected = (id: string) => CONNECTED_PREFIXES.some((prefix) => id.startsWith(prefix)) || !db.kalender.some(event => event.id === id);

  function chooseSort(next: AgendaSort) {
    setSort(next);
    try { localStorage.setItem(SORT_KEY, next); } catch { /* local preference only */ }
  }
  function chooseGroup(next: AgendaGroup) {
    setGroup(next);
    try { localStorage.setItem(GROUP_KEY, next); } catch { /* local preference only */ }
  }

  const buckets = useMemo<AgendaGroupBucket[]>(() => {
    const byDate = (a: KalenderEvent, b: KalenderEvent) => `${a.date}${a.time || ""}`.localeCompare(`${b.date}${b.time || ""}`);
    const basis = nurOffen ? upcoming.filter((event) => terminStatus(event) === "offen") : upcoming;
    const byPrio = (a: KalenderEvent, b: KalenderEvent) =>
      (PRIO_RANG[a.prio || ""] ?? 3) - (PRIO_RANG[b.prio || ""] ?? 3) || byDate(a, b);
    const sorted = sortiereMitPinsZuerst([...basis].sort(
      sort === "kategorie"
        ? (a, b) => categoryName(a.catId).localeCompare(categoryName(b.catId)) || byDate(a, b)
        : sort === "prio"
        ? byPrio
        : byDate,
    ), kalenderPins(db));

    if (group === "keine") {
      return [{ key: "all", label: "", color: "", events: sorted }];
    }

    const groupKey = (event: KalenderEvent) =>
      group === "tag" ? event.date : group === "monat" ? event.date.slice(0, 7) : event.catId;

    const map = new Map<string, KalenderEvent[]>();
    sorted.forEach((event) => {
      const key = groupKey(event);
      const list = map.get(key) ?? [];
      list.push(event);
      map.set(key, list);
    });

    const list: AgendaGroupBucket[] = [...map.entries()].map(([key, events]) => {
      if (group === "tag") {
        const label = new Date(`${key}T12:00:00`).toLocaleDateString("de-CH", { weekday: "long", day: "2-digit", month: "long" });
        return { key, label, color: "", events };
      }
      if (group === "monat") {
        const label = new Date(`${key}-01T12:00:00`).toLocaleDateString("de-CH", { month: "long", year: "numeric" });
        return { key, label, color: "", events };
      }
      return { key, label: categoryName(key), color: categoryColor(key), events };
    });

    if (group === "kategorie") list.sort((a, b) => a.label.localeCompare(b.label));
    else list.sort((a, b) => a.key.localeCompare(b.key));
    return list;
    // categoryName/categoryColor sind stabile Closures über db.kategorien.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, upcoming, sort, group, nurOffen]);

  function renderEvent(event: KalenderEvent) {
    const status = terminStatus(event);
    return (
      <article key={`${event.id}-${event.date}`} style={{ "--event-color": terminFarbe(event, categoryColor(event.catId)) } as CSSProperties}>
        <i />
        <time dateTime={event.date}><strong>{event.date.slice(8, 10)}</strong><span>{new Date(`${event.date}T12:00:00`).toLocaleDateString("de-CH", { month: "short" })}</span></time>
        <div className="calendar-agenda-copy">
          <h3 style={{ display: "flex", alignItems: "center", gap: 7 }}>
            <input type="checkbox" checked={status === "erledigt"} disabled={isConnected(event.id)} onChange={() => update(toggleEventErledigt(event.id))}
              aria-label={status === "erledigt" ? "Als offen markieren" : "Als erledigt markieren"} title={isConnected(event.id) ? "Im ursprünglichen Bereich bearbeiten" : "Erledigt"} style={{ cursor: "pointer", flexShrink: 0 }} />
            {event.prio && (
              <span title={`Priorität: ${EVENT_PRIOS.find((p) => p.id === event.prio)?.label}`}
                style={{ width: 8, height: 8, borderRadius: 999, flexShrink: 0, background: EVENT_PRIOS.find((p) => p.id === event.prio)?.farbe || "transparent" }} />
            )}
            <span style={status === "erledigt" ? { textDecoration: "line-through", opacity: 0.55 } : undefined}>{event.title}</span>
          </h3>
          <div>
            {event.time && <span><Clock3 size={12} />{event.time}{event.endTime ? `–${event.endTime}` : ""}</span>}
            {event.ort && <span><MapPin size={12} />{event.ort}</span>}
            <span>{categoryName(event.catId)}</span>
            {kalenderPins(db).includes(event.id) && <span>Angeheftet</span>}
            {status === "verpasst" && <span>Verpasst</span>}
            {event.checklist && event.checklist.length > 0 && (
              <span title="Checkliste">✓ {event.checklist.filter((c) => c.done).length}/{event.checklist.length}</span>
            )}
            {event.recur !== "none" && <span><Repeat2 size={12} />{RECUR_LABELS[event.recur]}</span>}
          </div>
          {event.checklist && event.checklist.length > 0 && (
            <ul style={{ listStyle: "none", margin: "6px 0 0", padding: 0, display: "flex", flexDirection: "column", gap: 2 }}>
              {event.checklist.map((item) => (
                <li key={item.id} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5 }}>
                  <input type="checkbox" checked={item.done} disabled={isConnected(event.id)} onChange={() => update(toggleChecklistItem(event.id, item.id))} aria-label={item.text} style={{ cursor: "pointer", flexShrink: 0 }} />
                  <span style={item.done ? { textDecoration: "line-through", opacity: 0.55 } : undefined}>{item.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="calendar-agenda-actions">
          <button className="calendar-icon-action" onClick={() => onEdit(event)} aria-label={`${event.title} öffnen`} title="Termin öffnen"><Pencil size={14} /></button>
          {!isConnected(event.id) && <button className="calendar-icon-action danger" onClick={() => onDelete(event.id)} aria-label={`${event.title} löschen`} title="Termin löschen"><Trash2 size={14} /></button>}
        </div>
      </article>
    );
  }

  return (
    <div className="calendar-agenda">
      <section className="calendar-agenda-section">
        <header><div><span>Nächste 365 Tage</span><h2>Anstehend</h2></div><strong>{upcoming.length}</strong></header>

        <div className="calendar-agenda-controls" role="group" aria-label="Agenda sortieren und gruppieren">
          <span className="calendar-agenda-control-label"><ArrowDownUp size={12} /> Sortieren</span>
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.id}
              className={sort === option.id ? "calendar-agenda-chip active" : "calendar-agenda-chip"}
              onClick={() => chooseSort(option.id)}
              aria-pressed={sort === option.id}
            >
              {option.label}
            </button>
          ))}
          <span className="calendar-agenda-control-divider" aria-hidden="true" />
          <span className="calendar-agenda-control-label"><Layers size={12} /> Gruppieren</span>
          {GROUP_OPTIONS.map((option) => (
            <button
              key={option.id}
              className={group === option.id ? "calendar-agenda-chip active" : "calendar-agenda-chip"}
              onClick={() => chooseGroup(option.id)}
              aria-pressed={group === option.id}
            >
              {option.label}
            </button>
          ))}
          <span className="calendar-agenda-control-divider" aria-hidden="true" />
          <button
            className={nurOffen ? "calendar-agenda-chip active" : "calendar-agenda-chip"}
            onClick={() => { const n = !nurOffen; setNurOffen(n); try { localStorage.setItem("redOs.calendarAgendaNurOffen", n ? "1" : "0"); } catch { /* local */ } }}
            aria-pressed={nurOffen}
            title="Erledigte Termine ausblenden"
          >
            Nur offene
          </button>
        </div>

        <div className="calendar-agenda-list">
          {buckets.map((bucket) => (
            <div key={bucket.key} className="calendar-agenda-bucket">
              {bucket.label && (
                <div className="calendar-agenda-group-head" style={{ "--event-color": bucket.color || "#8fa5ae" } as CSSProperties}>
                  {bucket.color && <i />}
                  <span>{bucket.label}</span>
                  <strong>{bucket.events.length}</strong>
                </div>
              )}
              {bucket.events.map(renderEvent)}
            </div>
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
