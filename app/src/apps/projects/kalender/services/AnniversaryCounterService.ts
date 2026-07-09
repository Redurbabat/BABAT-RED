import type { KalenderEvent } from "../../../../database/schema";

/**
 * RED Kalender — Jubiläums-Zähler (anniversary counter).
 * Für jährlich wiederkehrende Termine (`recur === "yearly"`) zeigt dies an,
 * wie viele Jahre seit dem URSPRÜNGLICHEN Datum vergangen sind.
 */

/**
 * Berechnet die Anzahl Jahre seit dem Ursprungsdatum bis zum Zieljahr.
 *
 * @param originalDatum - ISO-Datum (z. B. "2015-06-01") des ursprünglichen Ereignisses.
 * @param zielJahr - Das Jahr, gegen das gerechnet wird (z. B. das aktuelle Jahr).
 * @returns `zielJahr - Ursprungsjahr`. Ergebnis 0 oder negativ bedeutet, dass das
 *   Jubiläum noch nicht stattgefunden hat bzw. das Zieljahr das Gründungsjahr selbst
 *   ist — die aufrufende Stelle ist dafür verantwortlich, das Ergebnis nur sinnvoll
 *   zu verwenden (z. B. nichts anzuzeigen, wenn <= 0).
 */
export function berechneJahreSeit(originalDatum: string, zielJahr: number): number {
  const ursprungsJahr = Number(originalDatum.slice(0, 4));
  return zielJahr - ursprungsJahr;
}

/**
 * Prüft, ob ein Termin überhaupt jubiläumsfähig ist — d. h. jährlich wiederkehrt.
 */
export function istJubiläumsfaehig(event: KalenderEvent): boolean {
  return event.recur === "yearly";
}
