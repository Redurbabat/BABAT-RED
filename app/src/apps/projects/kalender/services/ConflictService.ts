import type { KalenderEvent } from "../../../../database/schema";

export interface EventKonflikt {
  a: KalenderEvent;
  b: KalenderEvent;
}

const STANDARD_DAUER_MIN = 30;

function toMinuten(zeit: string): number {
  const [h, m] = zeit.split(":").map(Number);
  return h * 60 + m;
}

function intervall(e: KalenderEvent): { start: number; ende: number } {
  const start = toMinuten(e.time);
  const ende = e.endTime ? toMinuten(e.endTime) : start + STANDARD_DAUER_MIN;
  return { start, ende: Math.max(ende, start) };
}

function ueberlappen(a: KalenderEvent, b: KalenderEvent): boolean {
  const ia = intervall(a);
  const ib = intervall(b);
  return ia.start < ib.ende && ib.start < ia.ende;
}

export function findConflicts(events: KalenderEvent[]): EventKonflikt[] {
  const out: EventKonflikt[] = [];
  const mitZeit = events.filter((e) => !!e.time);
  for (let i = 0; i < mitZeit.length; i++) {
    const a = mitZeit[i];
    for (let j = i + 1; j < mitZeit.length; j++) {
      const b = mitZeit[j];
      if (a.id === b.id) continue;
      if (a.date !== b.date) continue;
      if (!ueberlappen(a, b)) continue;
      out.push({ a, b });
    }
  }
  return out;
}

export function conflictsForDay(events: KalenderEvent[], dateIso: string): EventKonflikt[] {
  const tagesEvents = events.filter((e) => e.date === dateIso);
  return findConflicts(tagesEvents);
}
