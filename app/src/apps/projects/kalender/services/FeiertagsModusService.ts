import type { KalenderEvent } from "../../../../database/schema";
import type { Feiertag } from "./KalenderService";

/**
 * Feiertagsmodus: zeigt nur Feiertage + Termine, die auf einen Feiertag fallen.
 * Entrümpelt die Kalenderansicht auf Wunsch des Nutzers.
 */
export function filterFuerFeiertagsmodus(
  events: KalenderEvent[],
  feiertage: Feiertag[],
): KalenderEvent[] {
  const feiertagsDaten = new Set(feiertage.map((f) => f.date));
  return events.filter((e) => feiertagsDaten.has(e.date));
}
