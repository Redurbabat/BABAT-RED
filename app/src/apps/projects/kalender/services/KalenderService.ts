import type { DB, KalenderEvent } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

export interface NeuesEvent {
  title: string;
  date: string;
  endDate: string;
  time: string;
  endTime: string;
  ort: string;
  catId: string;
  recur: KalenderEvent["recur"];
  recurUntil: string;
  note: string;
  /** 500er #314: Erinnerung X Minuten vorher (0/undefined = keine). */
  erinnerungMin?: number;
}

/** EINE Farb-Quelle für Kategorie-Farben (500er #317) — vorher hatte jede
 * Ansicht ihren eigenen catColor-Helfer (REGEL 6: keine Duplikate). */
export function catColor(db: DB, catId: string): string {
  return db.kategorien.find((k) => k.id === catId)?.color || "var(--muted-c)";
}

export function catName(db: DB, catId: string): string {
  return db.kategorien.find((k) => k.id === catId)?.name || "–";
}

/** Brain-Notiz an einen Termin hängen (500er #323). */
export function setzeEventNotiz(id: string, notizId: string) {
  return (db: DB) => {
    const e = db.kalender.find((x) => x.id === id);
    if (e) e.notizId = notizId;
  };
}

export function addEvent(input: NeuesEvent) {
  return (db: DB) => {
    db.kalender.push({ id: uid(), ...input });
  };
}

export function updateEvent(id: string, input: NeuesEvent) {
  return (db: DB) => {
    const e = db.kalender.find((x) => x.id === id);
    if (e) Object.assign(e, input);
  };
}

export function deleteEvent(id: string) {
  return (db: DB) => {
    db.kalender = db.kalender.filter((x) => x.id !== id);
  };
}

export function duplicateEvent(id: string) {
  return (db: DB) => {
    const e = db.kalender.find((x) => x.id === id);
    if (e) db.kalender.push({ ...e, id: uid(), title: e.title + " (Kopie)" });
  };
}

/** Fügt bereits vollständige KalenderEvent-Objekte an (z.B. aus ICS-/CSV-Import). */
export function importEvents(events: KalenderEvent[]) {
  return (db: DB) => {
    db.kalender.push(...events);
  };
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function easter(y: number): Date {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31);
  const da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da);
}

export interface Feiertag {
  id: string;
  title: string;
  date: string;
}

export function holidaysForYear(y: number): Feiertag[] {
  const e = easter(y);
  return [
    { title: "Neujahr", date: `${y}-01-01` },
    { title: "Karfreitag", date: iso(addDays(e, -2)) },
    { title: "Ostermontag", date: iso(addDays(e, 1)) },
    { title: "Tag der Arbeit", date: `${y}-05-01` },
    { title: "Christi Himmelfahrt", date: iso(addDays(e, 39)) },
    { title: "Pfingstmontag", date: iso(addDays(e, 50)) },
    { title: "Tag der dt. Einheit", date: `${y}-10-03` },
    { title: "1. Weihnachtstag", date: `${y}-12-25` },
    { title: "2. Weihnachtstag", date: `${y}-12-26` },
  ].map((h) => ({ ...h, id: "hol_" + h.date }));
}

export function holidaysInRange(from: string, to: string): Feiertag[] {
  const y1 = +from.slice(0, 4);
  const y2 = +to.slice(0, 4);
  let out: Feiertag[] = [];
  for (let y = y1; y <= y2; y++) out = out.concat(holidaysForYear(y));
  return out.filter((h) => h.date >= from && h.date <= to);
}

export function expandEvents(events: KalenderEvent[], from: string, to: string): KalenderEvent[] {
  const out: KalenderEvent[] = [];
  events.forEach((e) => {
    const r = e.recur || "none";
    if (r === "none") {
      if ((e.endDate || e.date) >= from && e.date <= to) out.push(e);
      return;
    }
    if (r === "yearly") {
      const y1 = +from.slice(0, 4);
      const y2 = +to.slice(0, 4);
      for (let y = y1; y <= y2; y++) {
        const ds = e.date.replace(/^\d{4}/, String(y));
        if (ds >= from && ds <= to) out.push({ ...e, date: ds });
      }
      return;
    }
    let cur = new Date(e.date);
    const limitTime = Math.min(new Date(to).getTime(), e.recurUntil ? new Date(e.recurUntil).getTime() : new Date(to).getTime());
    const limit = new Date(limitTime);
    let g = 0;
    while (cur <= limit && g < 2000) {
      const ds = iso(cur);
      if (ds >= from) out.push({ ...e, date: ds });
      if (r === "daily") cur = addDays(cur, 1);
      else if (r === "weekly") cur = addDays(cur, 7);
      else if (r === "monthly") cur.setMonth(cur.getMonth() + 1);
      else break;
      g++;
    }
  });
  return out;
}

export function filterEvents(list: KalenderEvent[], query: string): KalenderEvent[] {
  const q = query.toLowerCase().trim();
  if (!q) return list;
  return list.filter((e) => [e.title, e.ort, e.note].join(" ").toLowerCase().includes(q));
}
