import type { KalenderEvent } from "../../../../database/schema";
import { iso, parseIso } from "../../../../utils/date";
import type { Feiertag } from "./KalenderService";

export interface TagZelle {
  date: string;
  inMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  events: KalenderEvent[];
  holidays: Feiertag[];
}

function toZelle(d: Date, inMonth: boolean, today: string, events: KalenderEvent[], holidays: Feiertag[]): TagZelle {
  const ds = iso(d);
  const wd = d.getDay();
  return {
    date: ds,
    inMonth,
    isToday: ds === today,
    isWeekend: wd === 0 || wd === 6,
    events: events.filter((e) => onDay(e, ds)).sort(byTime),
    holidays: holidays.filter((h) => h.date === ds),
  };
}

function onDay(e: KalenderEvent, ds: string): boolean {
  const end = e.endDate || e.date;
  return e.date <= ds && ds <= end;
}

function byTime(a: KalenderEvent, b: KalenderEvent): number {
  return (a.time || "").localeCompare(b.time || "");
}

/* ===== Wochenstart Mo/So (500er #322) =====
 * Geräte-Einstellung in localStorage (Muster graphStil) — Standard Montag.
 * Die Grid-Funktionen lesen sie direkt, damit keine Signatur bricht. */
const WOCHENSTART_KEY = "redOs.kalenderWochenstart";

export function kalenderWochenstart(): "mo" | "so" {
  try {
    return localStorage.getItem(WOCHENSTART_KEY) === "so" ? "so" : "mo";
  } catch {
    return "mo";
  }
}

export function setzeKalenderWochenstart(start: "mo" | "so"): void {
  try { localStorage.setItem(WOCHENSTART_KEY, start); } catch { /* Anzeige-only */ }
}

/** Offset eines Wochentags relativ zum eingestellten Wochenstart (0..6). */
function wochenstartOffset(d: Date): number {
  return kalenderWochenstart() === "so" ? d.getDay() : (d.getDay() + 6) % 7;
}

/** Kopfzeilen-Labels in der eingestellten Reihenfolge. */
export function wochentagLabels(): string[] {
  return kalenderWochenstart() === "so"
    ? ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"]
    : ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
}

/** Wochenmatrix für einen Monat, immer volle 6 Wochen (42 Tage) —
 * Wochenstart Mo oder So je Einstellung (#322). */
export function monthMatrix(year: number, month: number, events: KalenderEvent[], holidays: Feiertag[]): TagZelle[][] {
  const today = iso(new Date());
  const first = new Date(year, month, 1);
  const firstWeekday = wochenstartOffset(first);
  const start = new Date(year, month, 1 - firstWeekday);

  const weeks: TagZelle[][] = [];
  let cur = new Date(start);
  for (let w = 0; w < 6; w++) {
    const week: TagZelle[] = [];
    for (let d = 0; d < 7; d++) {
      week.push(toZelle(cur, cur.getMonth() === month, today, events, holidays));
      cur = new Date(cur);
      cur.setDate(cur.getDate() + 1);
    }
    weeks.push(week);
  }
  return weeks;
}

/** Die Woche, die `dateIso` enthält — Wochenstart je Einstellung (#322). */
export function weekDays(dateIso: string, events: KalenderEvent[], holidays: Feiertag[]): TagZelle[] {
  const today = iso(new Date());
  const d = parseIso(dateIso); // lokal parsen (500er #321)
  const weekday = wochenstartOffset(d);
  const startTag = new Date(d);
  startTag.setDate(d.getDate() - weekday);

  const out: TagZelle[] = [];
  for (let i = 0; i < 7; i++) {
    const cur = new Date(startTag);
    cur.setDate(startTag.getDate() + i);
    out.push(toZelle(cur, true, today, events, holidays));
  }
  return out;
}

export interface StundenSlot {
  hour: number;
  events: KalenderEvent[];
}

/** 24 Stunden-Slots für die Tagesansicht; Termine ohne Zeit landen separat (ganztägig). */
export function dayHourSlots(dateIso: string, events: KalenderEvent[]): { ganztags: KalenderEvent[]; stunden: StundenSlot[] } {
  const dayEvents = events.filter((e) => onDay(e, dateIso));
  const ganztags = dayEvents.filter((e) => !e.time).sort((a, b) => a.title.localeCompare(b.title));
  const timed = dayEvents.filter((e) => e.time);
  const stunden: StundenSlot[] = Array.from({ length: 24 }, (_, hour) => ({
    hour,
    events: timed.filter((e) => +e.time.slice(0, 2) === hour).sort(byTime),
  }));
  return { ganztags, stunden };
}

export interface MonatsUebersicht {
  month: number;
  label: string;
  days: TagZelle[][];
  eventCount: number;
}

const MONATE = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

/** 12 Mini-Monate für die Jahresansicht inkl. Termin-Zähler (für Heatmap). */
export function yearMonths(year: number, events: KalenderEvent[], holidays: Feiertag[]): MonatsUebersicht[] {
  return MONATE.map((label, month) => {
    const days = monthMatrix(year, month, events, holidays);
    const eventCount = days.flat().filter((z) => z.inMonth).reduce((sum, z) => sum + z.events.length, 0);
    return { month, label, days, eventCount };
  });
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + month + delta;
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
}

export function addWeeksToDate(dateIso: string, deltaWeeks: number): string {
  const d = parseIso(dateIso);
  d.setDate(d.getDate() + deltaWeeks * 7);
  return iso(d);
}

export function addDaysToDate(dateIso: string, delta: number): string {
  const d = parseIso(dateIso);
  d.setDate(d.getDate() + delta);
  return iso(d);
}
