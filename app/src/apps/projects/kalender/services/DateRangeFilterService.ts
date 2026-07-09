import type { KalenderEvent } from "../../../../database/schema";

/** Expliziter Datumsbereich für die Kalender-Filterung. "YYYY-MM-DD" oder null = kein Limit. */
export interface DatumsBereich {
  von: string | null;
  bis: string | null;
}

/**
 * Filtert Termine auf einen Datumsbereich [von, bis] (inklusiv).
 * Ist `von` null, gibt es keine Untergrenze; ist `bis` null, keine Obergrenze.
 * Sind beide null, werden die Termine unverändert zurückgegeben.
 * Reiner String-Vergleich, da `date` im Format "YYYY-MM-DD" vorliegt (lexikografisch = chronologisch).
 */
export function filterNachDatumsBereich(
  events: KalenderEvent[],
  bereich: DatumsBereich
): KalenderEvent[] {
  const { von, bis } = bereich;
  if (!von && !bis) return events;

  return events.filter((event) => {
    if (von && event.date < von) return false;
    if (bis && event.date > bis) return false;
    return true;
  });
}
