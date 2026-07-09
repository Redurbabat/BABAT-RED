import type { KalenderEvent } from "../../../../database/schema";

export interface ZeitFenster {
  from: string;
  to: string;
}

const DEFAULT_DAUER_MIN = 30;
const MIN_LUECKE_MIN = 15;

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function toHHMM(min: number): string {
  const h = Math.floor(min / 60)
    .toString()
    .padStart(2, "0");
  const m = (min % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

interface Intervall {
  start: number;
  end: number;
}

function busyIntervals(events: KalenderEvent[], dateIso: string): Intervall[] {
  return events
    .filter((e) => e.date === dateIso && !!e.time)
    .map((e) => {
      const start = toMin(e.time);
      const end = e.endTime ? toMin(e.endTime) : start + DEFAULT_DAUER_MIN;
      return { start, end: Math.max(end, start) };
    })
    .sort((a, b) => a.start - b.start);
}

function mergeIntervals(intervals: Intervall[]): Intervall[] {
  const out: Intervall[] = [];
  intervals.forEach((iv) => {
    const last = out[out.length - 1];
    if (last && iv.start <= last.end) {
      last.end = Math.max(last.end, iv.end);
    } else {
      out.push({ ...iv });
    }
  });
  return out;
}

export function findFreeSlots(
  events: KalenderEvent[],
  dateIso: string,
  dayStart = "07:00",
  dayEnd = "22:00"
): ZeitFenster[] {
  const startMin = toMin(dayStart);
  const endMin = toMin(dayEnd);
  if (endMin <= startMin) return [];

  const busy = mergeIntervals(busyIntervals(events, dateIso)).filter(
    (iv) => iv.end > startMin && iv.start < endMin
  );

  const slots: ZeitFenster[] = [];
  let cursor = startMin;

  busy.forEach((iv) => {
    const gapStart = cursor;
    const gapEnd = Math.min(iv.start, endMin);
    if (gapEnd - gapStart >= MIN_LUECKE_MIN) {
      slots.push({ from: toHHMM(gapStart), to: toHHMM(gapEnd) });
    }
    cursor = Math.max(cursor, iv.end);
  });

  if (cursor < endMin && endMin - cursor >= MIN_LUECKE_MIN) {
    slots.push({ from: toHHMM(cursor), to: toHHMM(endMin) });
  }

  return slots;
}

export function longestFreeSlot(
  events: KalenderEvent[],
  dateIso: string,
  dayStart?: string,
  dayEnd?: string
): ZeitFenster | null {
  const slots = findFreeSlots(events, dateIso, dayStart, dayEnd);
  if (!slots.length) return null;
  return slots.reduce((longest, cur) =>
    toMin(cur.to) - toMin(cur.from) > toMin(longest.to) - toMin(longest.from) ? cur : longest
  );
}
