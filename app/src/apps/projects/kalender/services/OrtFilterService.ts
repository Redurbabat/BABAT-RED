import type { KalenderEvent } from "../../../../database/schema";

/** Filtert Termine, deren Ort exakt dem gegebenen Ort entspricht (getrimmt, case-insensitive). */
export function filterByExactOrt(events: KalenderEvent[], ort: string): KalenderEvent[] {
  const gesucht = ort.trim().toLowerCase();
  return events.filter((event) => (event.ort ?? "").trim().toLowerCase() === gesucht);
}
