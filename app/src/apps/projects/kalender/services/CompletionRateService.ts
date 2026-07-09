import type { KalenderEvent } from "../../../../database/schema";

/**
 * Abschlussquote für vergangene Termine (RED Kalender).
 * Zählt, wie viele bereits vergangene Termine als erledigt/verpasst markiert
 * wurden bzw. unmarkiert geblieben sind.
 */
export interface AbschlussQuote {
  erledigtAnzahl: number;
  verpasstAnzahl: number;
  unmarkiertAnzahl: number;
  /**
   * Prozentsatz der markierten (erledigt+verpasst) Termine, die erledigt sind.
   * Gerundet auf ganze Zahlen. 0, wenn noch KEIN Termin markiert wurde
   * (vermeidet Division durch 0 bei erledigt+verpasst === 0).
   */
  erledigtProzent: number;
}

/**
 * Berechnet die Abschlussquote aus einer Liste bereits vergangener Termine.
 * Die Filterung auf "vergangen" obliegt dem Aufrufer — diese Funktion ist
 * rein/deterministisch und zählt nur die übergebenen Termine aus.
 */
export function berechneAbschlussQuote(pastEvents: KalenderEvent[]): AbschlussQuote {
  let erledigtAnzahl = 0;
  let verpasstAnzahl = 0;
  let unmarkiertAnzahl = 0;

  for (const event of pastEvents) {
    if (event.status === "erledigt") {
      erledigtAnzahl++;
    } else if (event.status === "verpasst") {
      verpasstAnzahl++;
    } else {
      unmarkiertAnzahl++;
    }
  }

  const markiertGesamt = erledigtAnzahl + verpasstAnzahl;
  const erledigtProzent =
    markiertGesamt === 0 ? 0 : Math.round((erledigtAnzahl / markiertGesamt) * 100);

  return { erledigtAnzahl, verpasstAnzahl, unmarkiertAnzahl, erledigtProzent };
}
