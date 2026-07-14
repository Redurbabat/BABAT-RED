import type { KalenderEvent } from "../../../../database/schema";

const DEFAULT_DURATION_MINUTES = 30;

function minutes(time: string): number {
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
}

export function eventDurationMinutes(event: KalenderEvent): number {
  if (!event.time) return 0;
  const start = minutes(event.time);
  const end = event.endTime ? minutes(event.endTime) : start + DEFAULT_DURATION_MINUTES;
  return Math.max(0, end - start);
}

export function scheduledMinutes(events: KalenderEvent[], date: string): number {
  return events
    .filter((event) => event.date <= date && (event.endDate || event.date) >= date)
    .reduce((total, event) => total + eventDurationMinutes(event), 0);
}

export function loadPercent(events: KalenderEvent[], date: string, availableMinutes = 15 * 60): number {
  if (availableMinutes <= 0) return 0;
  return Math.min(100, Math.round((scheduledMinutes(events, date) / availableMinutes) * 100));
}

export function sortChronologically(events: KalenderEvent[]): KalenderEvent[] {
  return [...events].sort((a, b) => `${a.date}T${a.time || "00:00"}`.localeCompare(`${b.date}T${b.time || "00:00"}`));
}
