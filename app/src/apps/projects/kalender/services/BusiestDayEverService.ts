import type { KalenderEvent } from "../../../../database/schema";

/**
 * Rekord für den belebtesten Kalendertag aller Zeiten.
 */
export interface BusiesterTagRekord {
  datum: string;
  anzahl: number;
}

/**
 * Findet den einzelnen Kalendertag mit den meisten Terminen über die
 * gesamte Historie (nicht nur ein Jahr).
 *
 * WICHTIGE ANNAHME: `events` ist das rohe, UN-EXPANDIERTE `db.kalender`-Array
 * (ein Eintrag pro gespeichertem Termin, inkl. wiederkehrender Serien-Basis-
 * einträge über `recur`). Wiederkehrende Termine werden NICHT auf ihre
 * einzelnen Vorkommen expandiert — es wird nur nach dem gespeicherten
 * `date`-Feld gruppiert. Wer die tatsächlichen Vorkommnisse (inkl. expandierter
 * Wiederholungen) zählen will, muss vorher selbst expandieren und das
 * expandierte Array übergeben.
 *
 * Bei Gleichstand gewinnt der früheste Termin (ISO-String-Vergleich), damit
 * das Ergebnis deterministisch ist.
 *
 * @param events rohes `db.kalender`-Array (nicht expandiert)
 * @returns der Rekord-Tag oder null, wenn `events` leer ist
 */
export function findeBusiestenTagEver(
  events: KalenderEvent[]
): BusiesterTagRekord | null {
  if (!events || events.length === 0) return null;

  const zaehlerProTag = new Map<string, number>();
  for (const ev of events) {
    if (!ev || !ev.date) continue;
    zaehlerProTag.set(ev.date, (zaehlerProTag.get(ev.date) ?? 0) + 1);
  }

  let bestesDatum: string | null = null;
  let besteAnzahl = 0;

  for (const [datum, anzahl] of zaehlerProTag.entries()) {
    if (
      anzahl > besteAnzahl ||
      (anzahl === besteAnzahl && bestesDatum !== null && datum < bestesDatum)
    ) {
      besteAnzahl = anzahl;
      bestesDatum = datum;
    }
  }

  if (bestesDatum === null) return null;

  return { datum: bestesDatum, anzahl: besteAnzahl };
}
