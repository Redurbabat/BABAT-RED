import type { KalenderEvent } from "../../../../database/schema";

/**
 * Ein einzelner Balken-Abschnitt eines mehrtägigen Termins innerhalb EINER
 * Grid-Zeile (Woche) der Monatsansicht. Ein Termin, der mehrere Wochen
 * überspannt, erzeugt mehrere MultiTagBalken-Einträge (einen pro Zeile).
 */
export interface MultiTagBalken {
  event: KalenderEvent;
  row: number;
  startCol: number;
  endCol: number;
}

/**
 * Berechnet aus einer Monatsmatrix (6 Zeilen x 7 Spalten, wie von
 * KalenderGridService.monthMatrix geliefert) die Balken-Segmente für alle
 * echten mehrtägigen Termine (event.endDate !== event.date).
 *
 * Reine Funktion: hängt nur von `events` und den Zell-Daten in `grid` ab.
 */
export function baueMultiTagBalken(events: KalenderEvent[], grid: { date: string }[][]): MultiTagBalken[] {
  const balken: MultiTagBalken[] = [];
  if (grid.length === 0) return balken;

  const gridStart = grid[0][0].date;
  const lastRow = grid[grid.length - 1];
  const gridEnd = lastRow[lastRow.length - 1].date;

  for (const event of events) {
    const end = event.endDate || event.date;
    if (end === event.date) continue; // kein echter Mehrtages-Termin

    const start = event.date < gridStart ? gridStart : event.date;
    const finish = end > gridEnd ? gridEnd : end;
    if (start > finish) continue; // Termin liegt komplett außerhalb des Grids

    for (let row = 0; row < grid.length; row++) {
      const woche = grid[row];
      const wochenStart = woche[0].date;
      const wochenEnd = woche[woche.length - 1].date;
      if (finish < wochenStart || start > wochenEnd) continue;

      let startCol = 0;
      let endCol = woche.length - 1;
      for (let c = 0; c < woche.length; c++) {
        if (woche[c].date === start) startCol = c;
        if (woche[c].date === finish) endCol = c;
      }
      // Falls Start/Ende außerhalb dieser Zeile liegen, Rand der Zeile nutzen.
      if (start < wochenStart) startCol = 0;
      if (finish > wochenEnd) endCol = woche.length - 1;

      balken.push({ event, row, startCol, endCol });
    }
  }

  return balken;
}
