import type { KalenderEvent } from "../../../../database/schema";

export interface WochentagsBalken {
  tag: string;
  kurzform: string;
  anzahl: number;
  anteil: number;
}

// Montag zuerst, Sonntag zuletzt. JS getDay() liefert 0=Sonntag..6=Samstag,
// daher unten via (getDay() + 6) % 7 auf diese Reihenfolge gemappt.
const WOCHENTAGE_MO_SO: { tag: string; kurzform: string }[] = [
  { tag: "Montag", kurzform: "Mo" },
  { tag: "Dienstag", kurzform: "Di" },
  { tag: "Mittwoch", kurzform: "Mi" },
  { tag: "Donnerstag", kurzform: "Do" },
  { tag: "Freitag", kurzform: "Fr" },
  { tag: "Samstag", kurzform: "Sa" },
  { tag: "Sonntag", kurzform: "So" },
];

/**
 * Bucketet Termine nach Wochentag (Montag..Sonntag, basierend auf event.date,
 * lokal geparst) und liefert alle 7 deutschen Wochentage mit Anzahl sowie
 * `anteil` (0-100) relativ zum belebtesten Wochentag, für Balkenbreiten.
 * Rein/deterministisch — keine Date.now()-Abhängigkeit.
 */
export function berechneWochentagsVerteilung(events: KalenderEvent[]): WochentagsBalken[] {
  const anzahlProTag = new Array(7).fill(0) as number[];

  for (const event of events) {
    if (!event?.date) continue;
    const datum = new Date(`${event.date}T00:00:00`);
    if (Number.isNaN(datum.getTime())) continue;
    const montagIndex = (datum.getDay() + 6) % 7;
    anzahlProTag[montagIndex] += 1;
  }

  const maxAnzahl = Math.max(0, ...anzahlProTag);

  return WOCHENTAGE_MO_SO.map(({ tag, kurzform }, index) => {
    const anzahl = anzahlProTag[index];
    const anteil = maxAnzahl > 0 ? (anzahl / maxAnzahl) * 100 : 0;
    return { tag, kurzform, anzahl, anteil };
  });
}
