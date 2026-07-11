import type { KalenderEvent } from "../../../../database/schema";

/**
 * RED Kalender: "Serie endet bald"-Alarm.
 * Findet wiederkehrende Termine (recur !== "none"), deren recurUntil
 * innerhalb der nächsten N Tage liegt — damit der Nutzer merkt, bevor
 * eine Serie leise aufhört.
 */

export interface EndendeSerie {
  event: KalenderEvent;
  tageVerbleibend: number;
}

/** Tagesdifferenz zwischen zwei Datums-Strings (YYYY-MM-DD), gerundet. */
function tageDiff(von: string, bis: string): number {
  return Math.round(
    (new Date(bis).getTime() - new Date(von).getTime()) / 86400000
  );
}

/**
 * Findet wiederkehrende Serien, deren Enddatum (recurUntil) innerhalb der
 * nächsten `schwelleTage` Tage liegt (inkl. heute), sortiert nach
 * baldigstem Ende zuerst. Rein/deterministisch — `heute` wird übergeben.
 */
export function findeBaldEndendeSerien(
  alleEvents: KalenderEvent[],
  heute: string,
  schwelleTage = 14
): EndendeSerie[] {
  const treffer: EndendeSerie[] = [];

  for (const event of alleEvents) {
    if (event.recur === "none") continue;
    if (!event.recurUntil) continue;

    const tageVerbleibend = tageDiff(heute, event.recurUntil);
    if (tageVerbleibend < 0 || tageVerbleibend > schwelleTage) continue;

    treffer.push({ event, tageVerbleibend });
  }

  treffer.sort((a, b) => a.tageVerbleibend - b.tageVerbleibend);
  return treffer;
}
