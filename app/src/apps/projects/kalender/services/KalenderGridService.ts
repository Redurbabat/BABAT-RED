import type { KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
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

/* 500er #322: Wochenstart Mo/So — geräte-lokale Einstellung (kein DB-Schema). */
export type Wochenstart = "mo" | "so";
const WOCHENSTART_KEY = "redOs.kalenderWochenstart";
export function leseWochenstart(): Wochenstart {
  try { return localStorage.getItem(WOCHENSTART_KEY) === "so" ? "so" : "mo"; } catch { return "mo"; }
}
export function setzeWochenstart(w: Wochenstart) {
  try { localStorage.setItem(WOCHENSTART_KEY, w); } catch { /* verzichtbar */ }
}
/** Wochentags-Index relativ zum eingestellten Wochenstart (0 = erster Spaltentag). */
function wdIndex(d: Date, start: Wochenstart): number {
  return start === "so" ? d.getDay() : (d.getDay() + 6) % 7;
}
/** Spalten-Labels in der eingestellten Reihenfolge. */
export function wochentagLabels(start: Wochenstart = leseWochenstart()): string[] {
  const mo = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  return start === "so" ? ["So", ...mo.slice(0, 6)] : mo;
}

/** Wochenmatrix für einen Monat, immer volle 6 Wochen (42 Tage); Wochenstart folgt der Einstellung. */
export function monthMatrix(year: number, month: number, events: KalenderEvent[], holidays: Feiertag[]): TagZelle[][] {
  const today = iso(new Date());
  const first = new Date(year, month, 1);
  const firstWeekday = wdIndex(first, leseWochenstart());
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

/** Woche, die `dateIso` enthält — Startspalte folgt der Wochenstart-Einstellung. */
export function weekDays(dateIso: string, events: KalenderEvent[], holidays: Feiertag[]): TagZelle[] {
  const today = iso(new Date());
  const d = new Date(dateIso);
  const weekday = wdIndex(d, leseWochenstart());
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
  const d = new Date(dateIso);
  d.setDate(d.getDate() + deltaWeeks * 7);
  return iso(d);
}

export function addDaysToDate(dateIso: string, delta: number): string {
  const d = new Date(dateIso);
  d.setDate(d.getDate() + delta);
  return iso(d);
}
