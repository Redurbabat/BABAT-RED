import type { KalenderEvent } from "../../../../database/schema";

/** Erster und letzter Termin eines Tages (nur Termine mit gültiger Uhrzeit). */
export interface TagesRandTermine {
  erster: KalenderEvent | null;
  letzter: KalenderEvent | null;
}

/** Prüft, ob `time` ein gültiges "HH:MM"-Format hat. */
function hatGueltigeZeit(time: string | undefined): boolean {
  if (!time) return false;
  return /^\d{1,2}:\d{2}$/.test(time);
}

/**
 * Findet den ersten und letzten Termin (nach Uhrzeit sortiert) an `dateIso`.
 * Nur Termine mit parsebarer `time` werden berücksichtigt. Gibt es nur einen
 * passenden Termin, sind `erster` und `letzter` dasselbe Objekt. Gibt es
 * keinen, sind beide `null`. Rein/deterministisch — kein Wiederholungs-
 * Handling, `events` sollte bereits eine flache Vorkommen-Liste sein.
 */
export function findeTagesRandTermine(
  events: KalenderEvent[],
  dateIso: string,
): TagesRandTermine {
  const tagesTermine = events
    .filter((e) => e.date === dateIso && hatGueltigeZeit(e.time))
    .slice()
    .sort((a, b) => a.time.localeCompare(b.time));

  if (tagesTermine.length === 0) {
    return { erster: null, letzter: null };
  }

  return {
    erster: tagesTermine[0],
    letzter: tagesTermine[tagesTermine.length - 1],
  };
}
