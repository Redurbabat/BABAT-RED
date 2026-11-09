import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  CalendarCheck2,
  Clock3,
  Copy,
  Focus,
  Layers3,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { DB, KalenderEvent } from "../../../../database/schema";
import { fmtDate, iso } from "../../../../utils/date";
import type { EventKonflikt } from "../services/ConflictService";
import { loadPercent, sortChronologically } from "../services/CalendarMetricsService";
import { longestFreeSlot } from "../services/FreeTimeService";
import type { ViewMode } from "../services/ViewMode";

interface CalendarOverviewProps {
  db: DB;
  today: string;
  events: KalenderEvent[];
  conflicts: EventKonflikt[];
  connectedCount: number;
  onOpenView: (view: ViewMode, date?: string) => void;
  onEventClick: (event: KalenderEvent) => void;
  onNew: () => void;
  onFocusBlock: () => void;
  onCopyDay: () => void;
}

function addDays(date: string, offset: number): string {
  const value = new Date(`${date}T12:00:00`);
  value.setDate(value.getDate() + offset);
  return iso(value);
}

function categoryColor(db: DB, id: string): string {
  return db.kategorien.find((category) => category.id === id)?.color ?? "#e0404d";
}

function isUpcoming(event: KalenderEvent, now: Date): boolean {
  const time = event.time || "23:59";
  return new Date(`${event.date}T${time}:00`).getTime() >= now.getTime();
}

export function CalendarOverview({
  db,
  today,
  events,
  conflicts,
  connectedCount,
  onOpenView,
  onEventClick,
  onNew,
  onFocusBlock,
  onCopyDay,
}: CalendarOverviewProps) {
  const reduceMotion = useReducedMotion();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const week = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(today, index)), [today]);
  const ordered = useMemo(() => sortChronologically(events), [events]);
  const todayEvents = ordered.filter((event) => event.date <= today && (event.endDate || event.date) >= today);
  const next = ordered.find((event) => isUpcoming(event, now)) ?? ordered[0];
  const free = longestFreeSlot(events, today);
  const load = loadPercent(events, today);
  const weekEvents = ordered.filter((event) => event.date >= week[0] && event.date <= week[6]);
  const maxDaily = Math.max(1, ...week.map((date) => weekEvents.filter((event) => event.date === date).length));

  return (
    <div className="calendar-overview">
      <section className="calendar-briefing" aria-labelledby="calendar-briefing-title">
        <div className="calendar-briefing-copy">
          <span className="calendar-kicker"><Sparkles size={13} /> Tagesarchitektur</span>
          <h2 id="calendar-briefing-title">
            {todayEvents.length === 0
              ? "Heute gehört dir."
              : `${todayEvents.length} ${todayEvents.length === 1 ? "Fixpunkt" : "Fixpunkte"} formen deinen Tag.`}
          </h2>
          <p>
            {free
              ? `Das größte freie Fenster liegt zwischen ${free.from} und ${free.to}.`
              : "Dein verfügbarer Zeitraum ist vollständig belegt."}
          </p>
          <div className="calendar-briefing-actions">
            <button className="calendar-primary-action" onClick={onNew}><Plus size={15} /> Termin</button>
            <button onClick={onFocusBlock}><Focus size={15} /> Fokusblock</button>
            <button className="calendar-icon-action" onClick={onCopyDay} title="Tagesplan kopieren" aria-label="Tagesplan kopieren"><Copy size={15} /></button>
          </div>
        </div>

        <div className="calendar-now" aria-label="Aktuelle Zeit">
          <span>{now.toLocaleDateString("de-CH", { weekday: "long", day: "2-digit", month: "long" })}</span>
          <strong>{now.toLocaleTimeString("de-CH", { hour: "2-digit", minute: "2-digit" })}</strong>
          <em>{load}% geplant</em>
        </div>
      </section>

      <section className="calendar-signal-strip" aria-label="Kalenderstatus">
        <div><CalendarCheck2 size={16} /><span>Heute</span><strong>{todayEvents.length}</strong><em>Termine</em></div>
        <div><Clock3 size={16} /><span>Freies Fenster</span><strong>{free ? `${free.from}–${free.to}` : "Keines"}</strong><em>07:00–22:00</em></div>
        <div><Layers3 size={16} /><span>Diese Woche</span><strong>{weekEvents.length}</strong><em>Fixpunkte</em></div>
        <div><ShieldCheck size={16} /><span>Konflikte</span><strong>{conflicts.length}</strong><em>{conflicts.length ? "Prüfen" : "Alles klar"}</em></div>
      </section>

      <section className="calendar-overview-grid">
        <div className="calendar-horizon-panel">
          <div className="calendar-section-heading">
            <div><span>7-Tage-Horizont</span><h2>Woche in Tiefe</h2></div>
            <button onClick={() => onOpenView("woche")}><span>Woche öffnen</span><ArrowUpRight size={15} /></button>
          </div>
          <div className="calendar-horizon" role="group" aria-label="Auslastung der nächsten sieben Tage" tabIndex={0}>
            {week.map((date, index) => {
              const count = weekEvents.filter((event) => event.date === date).length;
              const height = 20 + (count / maxDaily) * 76;
              return (
                <motion.button
                  key={date}
                  type="button"
                  aria-label={`${new Date(`${date}T12:00:00`).toLocaleDateString("de-CH", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}: ${count} ${count === 1 ? "Termin" : "Termine"}`}
                  className={date === today ? "is-today" : ""}
                  style={{ "--calendar-load": `${height}%`, "--calendar-depth": index } as CSSProperties}
                  initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduceMotion ? 0 : index * 0.045, duration: 0.38 }}
                  onClick={() => onOpenView("tag", date)}
                >
                  <span>{new Date(`${date}T12:00:00`).toLocaleDateString("de-CH", { weekday: "short" })}</span>
                  <i><b /></i>
                  <strong>{date.slice(8, 10)}</strong>
                  <em>{count}</em>
                </motion.button>
              );
            })}
          </div>
        </div>

        <div className="calendar-next-panel">
          <div className="calendar-section-heading">
            <div><span>Nächste Bewegung</span><h2>{next ? next.title : "Keine Termine"}</h2></div>
          </div>
          {next ? (
            <button
              className="calendar-next-event"
              style={{ "--event-color": categoryColor(db, next.catId) } as CSSProperties}
              onClick={() => onEventClick(next)}
            >
              <span>{fmtDate(next.date)}</span>
              <strong>{next.time || "Ganztägig"}</strong>
              <em>{next.ort || "Kein Ort hinterlegt"}</em>
              <ArrowUpRight size={17} />
            </button>
          ) : (
            <div className="calendar-empty-state">Plane deinen nächsten Fixpunkt.</div>
          )}
          <div className="calendar-source-status">
            <span><i /> RED-Verbindungen</span>
            <strong>{connectedCount} eingeblendete Signale</strong>
            <em>Learning, Health, Finance, Ziele und Erinnerungen</em>
          </div>
        </div>
      </section>

      <section className="calendar-upcoming-panel">
        <div className="calendar-section-heading">
          <div><span>Agenda</span><h2>Die nächsten Fixpunkte</h2></div>
          <button onClick={() => onOpenView("agenda")}><span>Alle anzeigen</span><ArrowUpRight size={15} /></button>
        </div>
        <div className="calendar-upcoming-list">
          {ordered.slice(0, 6).map((event, index) => (
            <motion.button
              key={`${event.id}-${event.date}`}
              style={{ "--event-color": categoryColor(db, event.catId) } as CSSProperties}
              initial={reduceMotion ? false : { opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: reduceMotion ? 0 : index * 0.035 }}
              onClick={() => onEventClick(event)}
            >
              <i />
              <span>{fmtDate(event.date)}</span>
              <strong>{event.title}</strong>
              <em>{event.time || "Ganztägig"}</em>
              <ArrowUpRight size={14} />
            </motion.button>
          ))}
          {ordered.length === 0 && <div className="calendar-empty-state">Noch keine kommenden Termine.</div>}
        </div>
      </section>
    </div>
  );
}
