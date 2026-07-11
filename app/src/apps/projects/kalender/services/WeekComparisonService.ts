import type { KalenderEvent } from "../../../../database/schema";

/**
 * RED Kalender — Woche-zu-Woche-Vergleich ("diese Woche vs. letzte Woche").
 * Bewusst getrennt vom bestehenden Monats-Vergleich (PeriodComparisonService /
 * MonthComparisonWidget) — hier geht es NUR um die zwei jeweils letzten
 * ISO-Wochen, nicht um Monate.
 *
 * Reine Funktion: der Aufrufer filtert die Termine bereits auf die passenden
 * ISO-Wochen-Zeiträume vor (z. B. via IsoWeekService) und übergibt zwei Listen.
 */
export interface WochenVergleich {
  dieseWoche: number;
  letzteWoche: number;
  differenz: number;
}

export function berechneWochenVergleich(
  dieseWocheEvents: KalenderEvent[],
  letzteWocheEvents: KalenderEvent[],
): WochenVergleich {
  const dieseWoche = dieseWocheEvents.length;
  const letzteWoche = letzteWocheEvents.length;
  return {
    dieseWoche,
    letzteWoche,
    differenz: dieseWoche - letzteWoche,
  };
}
