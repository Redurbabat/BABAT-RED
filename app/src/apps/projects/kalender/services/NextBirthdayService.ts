import type { KalenderEvent } from "../../../../database/schema";

/* ============================================================
 * 🎂 RED Nächster Geburtstag — findet aus einer Liste von
 * Geburtstags-Brücken-Events (siehe GeburtstagsBridgeService.ts,
 * `birthdaysAsEvents`) den zeitlich nächsten (heute oder in der
 * Zukunft). Rein/pur — `heute` wird übergeben, keine `new Date()`-
 * Aufrufe ohne Parameter, keine Mutation.
 * ============================================================ */

export interface NaechsterGeburtstag {
  event: KalenderEvent;
  tageEntfernt: number;
}

/** Tage-Differenz zwischen zwei "YYYY-MM-DD"-Daten (b - a), gerundet. */
function tageDiff(a: string, b: string): number {
  const MS_PRO_TAG = 86400000;
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / MS_PRO_TAG);
}

/**
 * Findet aus `geburtstagsEvents` (typischerweise `birthdaysAsEvents(db, jahr)`
 * für das laufende Jahr + ggf. `jahr+1`, damit Geburtstage um den Jahres-
 * wechsel herum nicht verloren gehen) den nächsten Geburtstag ab `heute`
 * (inklusive, also `tageEntfernt === 0` für "heute").
 *
 * Gibt `null` zurück, wenn die Liste leer ist oder alle Events in der
 * Vergangenheit liegen.
 */
export function findeNaechstenGeburtstag(
  geburtstagsEvents: KalenderEvent[],
  heute: string,
): NaechsterGeburtstag | null {
  let bester: NaechsterGeburtstag | null = null;

  for (const event of geburtstagsEvents) {
    if (!event.date) continue;
    const tageEntfernt = tageDiff(heute, event.date);
    if (tageEntfernt < 0) continue;
    if (!bester || tageEntfernt < bester.tageEntfernt) {
      bester = { event, tageEntfernt };
    }
  }

  return bester;
}
