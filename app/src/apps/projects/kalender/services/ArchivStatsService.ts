import type { KalenderEvent } from "../../../../database/schema";

/**
 * Mehrjahres-Archiv-Übersicht — eigenständig, unabhängig vom einjährigen
 * StatsService. Zeigt das Termin-Wachstum über die Kalenderjahre hinweg.
 */
export interface JahresArchivEintrag {
  jahr: number;
  anzahl: number;
}

/**
 * Zählt die (rohen, nicht expandierten) Termine pro Kalenderjahr.
 * Termine mit fehlendem/ungültigem Datum werden übersprungen.
 * Ergebnis aufsteigend sortiert (ältestes Jahr zuerst).
 */
export function archivProJahr(alleEvents: KalenderEvent[]): JahresArchivEintrag[] {
  const zaehler = new Map<number, number>();

  for (const event of alleEvents) {
    if (!event?.date || event.date.length < 4) continue;
    const jahrStr = event.date.slice(0, 4);
    const jahr = Number(jahrStr);
    if (!Number.isInteger(jahr) || jahrStr.length !== 4) continue;
    zaehler.set(jahr, (zaehler.get(jahr) ?? 0) + 1);
  }

  return Array.from(zaehler.entries())
    .map(([jahr, anzahl]) => ({ jahr, anzahl }))
    .sort((a, b) => a.jahr - b.jahr);
}
