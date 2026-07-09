import type { KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

export function dayIntensity(events: KalenderEvent[], from: string, to: string): Record<string, number> {
  const out: Record<string, number> = {};
  events.forEach((e) => {
    if (e.date < from || e.date > to) return;
    out[e.date] = (out[e.date] || 0) + 1;
  });
  return out;
}

export function intensityLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

export function intensityForYear(
  events: KalenderEvent[],
  year: number
): { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[] {
  const from = `${year}-01-01`;
  const to = `${year}-12-31`;
  const counts = dayIntensity(events, from, to);
  const out: { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 }[] = [];
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const daysInMonth = [31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  for (let m = 0; m < 12; m++) {
    for (let d = 1; d <= daysInMonth[m]; d++) {
      const date = iso(new Date(year, m, d));
      const count = counts[date] || 0;
      out.push({ date, count, level: intensityLevel(count) });
    }
  }
  return out;
}
