import type { KalenderEvent } from "../../../../database/schema";

export interface WochentagsHaeufigkeit {
  tag: string;
  anzahl: number;
}

const WOCHENTAGE_DE = [
  "Sonntag",
  "Montag",
  "Dienstag",
  "Mittwoch",
  "Donnerstag",
  "Freitag",
  "Samstag",
];

/**
 * Bucketet Termine nach Wochentag (basierend auf event.date, lokal geparst)
 * und liefert alle 7 deutschen Wochentage mit Anzahl, absteigend sortiert
 * nach Häufigkeit. Rein/deterministisch — keine Date.now()-Abhängigkeit.
 */
export function berechneBusiestWeekday(events: KalenderEvent[]): WochentagsHaeufigkeit[] {
  const anzahlProTag = new Array(7).fill(0) as number[];

  for (const event of events) {
    if (!event?.date) continue;
    const datum = new Date(`${event.date}T00:00:00`);
    if (Number.isNaN(datum.getTime())) continue;
    const tagIndex = datum.getDay();
    anzahlProTag[tagIndex] += 1;
  }

  return WOCHENTAGE_DE.map((tag, index) => ({
    tag,
    anzahl: anzahlProTag[index],
  })).sort((a, b) => b.anzahl - a.anzahl);
}
