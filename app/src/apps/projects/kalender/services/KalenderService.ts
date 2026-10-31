import type { DB, KalenderEvent } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { kalenderTagesAbstand, lokalesKalenderDatum, serienAusnahmen, terminStatus, terminVorkommen } from "./KalenderEventDetails";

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
  prio?: KalenderEvent["prio"];
  erledigt?: boolean;
  checklist?: KalenderEvent["checklist"];
  farbe?: string;
  status?: KalenderEvent["status"];
  ausnahmen?: string[];
  url?: string;
}

/** Ein Subtask-Element eines Termins umschalten (Notion-Checkliste). */
export function toggleChecklistItem(eventId: string, itemId: string) {
  return (db: DB) => {
    const e = db.kalender.find((x) => x.id === eventId);
    if (!e?.checklist) return;
    const it = e.checklist.find((c) => c.id === itemId);
    if (it) it.done = !it.done;
  };
}

/** Notion-Prioritäts-Optionen (Select) + Anzeige-Meta — zentrale Quelle. */
export const EVENT_PRIOS: { id: NonNullable<KalenderEvent["prio"]>; label: string; farbe: string }[] = [
  { id: "", label: "—", farbe: "transparent" },
  { id: "hoch", label: "Hoch", farbe: "#b5675f" },
  { id: "mittel", label: "Mittel", farbe: "#e0404d" },
  { id: "niedrig", label: "Niedrig", farbe: "#8fa5ae" },
];

/** Termin als erledigt/offen umschalten (Notion-Checkbox). */
export function toggleEventErledigt(id: string) {
  return (db: DB) => {
    const e = db.kalender.find((x) => x.id === id);
    if (e) {
      e.erledigt = terminStatus(e) !== "erledigt";
      e.status = e.erledigt ? "erledigt" : undefined;
    }
  };
}

export function addEvent(input: NeuesEvent) {
  return (db: DB) => {
    db.kalender.push({ id: uid(), ...structuredClone(input) });
  };
}

export function updateEvent(id: string, input: NeuesEvent) {
  return (db: DB) => {
    const e = db.kalender.find((x) => x.id === id);
    if (e) Object.assign(e, structuredClone(input));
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
    if (e) db.kalender.push({ ...structuredClone(e), id: uid(), title: e.title + " (Kopie)" });
  };
}

/** Fügt bereits vollständige KalenderEvent-Objekte an (z.B. aus ICS-/CSV-Import). */
export function importEvents(events: KalenderEvent[]) {
  return (db: DB) => {
    db.kalender.push(...events);
  };
}

/** TQ-W5-Bugfix: Monats-Schritt ohne Drift — ein Termin am 31. rollte per
 * setMonth(+1) ueber „Feb 31" auf den 3. Maerz und blieb dort fuer immer.
 * Der Anker-Tag bleibt erhalten, kurze Monate klemmen auf ihren letzten Tag. */
export function naechsterMonat(d: Date, ankerTag: number): Date {
  const n = new Date(d.getFullYear(), d.getMonth() + 1, 1);
  const tage = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
  n.setDate(Math.min(ankerTag, tage));
  return n;
}

/** TQ-W5-Bugfix: Jahres-Wiederholung am 29.02. verschwand in Nicht-Schaltjahren
 * still (ungueltiger String) — jetzt faellt sie auf den 28.02. */
export function jahresDatum(datum: string, jahr: number): string {
  const ds = `${jahr}${datum.slice(4)}`;
  if (ds.slice(5) === "02-29" && new Date(jahr, 1, 29).getDate() !== 29) return `${jahr}-02-28`;
  return ds;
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
    { title: "Berchtoldstag", date: `${y}-01-02` },
    { title: "Karfreitag", date: iso(addDays(e, -2)) },
    { title: "Ostermontag", date: iso(addDays(e, 1)) },
    { title: "Auffahrt", date: iso(addDays(e, 39)) },
    { title: "Pfingstmontag", date: iso(addDays(e, 50)) },
    { title: "Bundesfeier", date: `${y}-08-01` },
    { title: "Weihnachten", date: `${y}-12-25` },
    { title: "Stephanstag", date: `${y}-12-26` },
  ].map((h) => ({ ...h, id: "hol_" + h.date }));
}

export function holidaysInRange(from: string, to: string): Feiertag[] {
  const y1 = +from.slice(0, 4);
  const y2 = +to.slice(0, 4);
  let out: Feiertag[] = [];
  for (let y = y1; y <= y2; y++) out = out.concat(holidaysForYear(y));
  return out.filter((h) => h.date >= from && h.date <= to);
}

/** "YYYY-MM-DD" als LOKALE Mitternacht (Muster ErnaehrungService.parse). */
function lokalesDatum(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function expandEvents(events: KalenderEvent[], from: string, to: string): KalenderEvent[] {
  const out: KalenderEvent[] = [];
  const fensterStart = lokalesKalenderDatum(from);
  if (!fensterStart || !lokalesKalenderDatum(to) || from > to) return out;
  events.forEach((e) => {
    const ausnahmen = new Set(serienAusnahmen(e.ausnahmen));
    const r = e.recur || "none";
    if (r === "none") {
      if ((e.endDate || e.date) >= from && e.date <= to) out.push(e);
      return;
    }
    if (!lokalesKalenderDatum(e.date)) return;
    const dauerTage = Math.max(0, kalenderTagesAbstand(e.date, e.endDate || e.date) ?? 0);
    const fruehesterStart = addDays(fensterStart, -dauerTage);
    if (r === "yearly") {
      const y1 = Math.max(+e.date.slice(0, 4), fruehesterStart.getFullYear());
      const y2 = +to.slice(0, 4);
      for (let y = y1; y <= y2; y++) {
        const ds = jahresDatum(e.date, y);
        const occurrence = terminVorkommen(e, ds);
        if (ds >= e.date && (occurrence.endDate || ds) >= from && ds <= to && (!e.recurUntil || ds <= e.recurUntil) && !ausnahmen.has(ds)) out.push(occurrence);
      }
      return;
    }
    // ⚠️ LOKAL parsen: new Date("YYYY-MM-DD") wäre UTC-Mitternacht, und weil
    // iso() mit lokalen Gettern formatiert, rutschten Vorkommen in Zeitzonen
    // westlich von UTC einen Tag nach vorn (Kern-Befund der Review-Wellen —
    // „Training (Montag)" stand dort sonntags im Kalender).
    let cur = lokalesDatum(e.date);
    const ankerTag = cur.getDate(); // TQ-W5: Monats-Anker (verhindert 31.→3. Drift)
    // Seek near the visible window before applying the output guard. Otherwise
    // daily series silently disappear after 2000 historical stepping days.
    if (r === "daily" || r === "weekly") {
      const schritt = r === "daily" ? 1 : 7;
      const abstand = kalenderTagesAbstand(e.date, iso(fruehesterStart)) ?? 0;
      cur = addDays(cur, Math.max(0, Math.floor(abstand / schritt)) * schritt);
    } else if (r === "monthly") {
      const monate = (fruehesterStart.getFullYear() - cur.getFullYear()) * 12 + fruehesterStart.getMonth() - cur.getMonth();
      const nahe = new Date(cur.getFullYear(), cur.getMonth() + Math.max(0, monate - 1), 1);
      nahe.setDate(Math.min(ankerTag, new Date(nahe.getFullYear(), nahe.getMonth() + 1, 0).getDate()));
      cur = nahe;
    }
    const limitTime = Math.min(lokalesDatum(to).getTime(), e.recurUntil ? lokalesDatum(e.recurUntil).getTime() : lokalesDatum(to).getTime());
    const limit = new Date(limitTime);
    let g = 0;
    while (cur <= limit && g < 2000) {
      const ds = iso(cur);
      const occurrence = terminVorkommen(e, ds);
      if ((occurrence.endDate || ds) >= from && !ausnahmen.has(ds)) out.push(occurrence);
      if (r === "daily") cur = addDays(cur, 1);
      else if (r === "weekly") cur = addDays(cur, 7);
      else if (r === "monthly") cur = naechsterMonat(cur, ankerTag);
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
