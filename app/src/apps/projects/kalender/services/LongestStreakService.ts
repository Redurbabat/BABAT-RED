import type { KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

export interface Streak {
  start: string;
  ende: string;
  laengeTage: number;
}

function tageMitTerminen(events: KalenderEvent[]): Set<string> {
  const tage = new Set<string>();
  for (const ev of events) {
    if (ev.date) tage.add(ev.date);
  }
  return tage;
}

export function laengsteStreakMitTerminen(
  events: KalenderEvent[],
  from: string,
  to: string
): Streak | null {
  const tage = tageMitTerminen(events);
  let beste: Streak | null = null;
  let laufStart: string | null = null;
  let laufLaenge = 0;

  const start = new Date(from);
  const ende = new Date(to);
  for (let d = new Date(start); d.getTime() <= ende.getTime(); d.setDate(d.getDate() + 1)) {
    const tag = iso(d);
    if (tage.has(tag)) {
      if (laufStart === null) {
        laufStart = tag;
        laufLaenge = 1;
      } else {
        laufLaenge += 1;
      }
      if (!beste || laufLaenge > beste.laengeTage) {
        beste = { start: laufStart, ende: tag, laengeTage: laufLaenge };
      }
    } else {
      laufStart = null;
      laufLaenge = 0;
    }
  }

  return beste;
}

export function aktuelleStreakMitTerminen(events: KalenderEvent[], heute: string): number {
  const tage = tageMitTerminen(events);
  let anzahl = 0;
  const d = new Date(heute);
  for (;;) {
    const tag = iso(d);
    if (!tage.has(tag)) break;
    anzahl += 1;
    d.setDate(d.getDate() - 1);
  }
  return anzahl;
}
