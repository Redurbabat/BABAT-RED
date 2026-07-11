import type { KalenderEvent } from "../../../../database/schema";

/** Jahres-Vergleich: dieses Jahr vs. letztes Jahr (reine Gesamtanzahl, keine Monatsaufschlüsselung). */
export interface JahresVergleich {
  diesesJahr: number;
  letztesJahr: number;
  /** Prozentuale Veränderung ggü. Vorjahr, gerundet auf ganze Zahl. 0 falls letztesJahr 0 ist. */
  differenzProzent: number;
}

/**
 * Berechnet den einfachen Jahres-Gesamtvergleich aus zwei bereits vorgefilterten
 * Event-Listen (ein Jahr je Liste). Zählt nur, filtert nicht selbst nach Datum.
 */
export function berechneJahresVergleich(
  diesesJahrEvents: KalenderEvent[],
  letztesJahrEvents: KalenderEvent[]
): JahresVergleich {
  const diesesJahr = diesesJahrEvents.length;
  const letztesJahr = letztesJahrEvents.length;
  const differenzProzent =
    letztesJahr === 0 ? 0 : Math.round(((diesesJahr - letztesJahr) / letztesJahr) * 100);

  return { diesesJahr, letztesJahr, differenzProzent };
}
