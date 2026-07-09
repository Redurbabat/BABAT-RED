import type { KalenderEvent } from "../../../../database/schema";

export interface WortHaeufigkeit {
  wort: string;
  anzahl: number;
}

/** Kurze deutsche Stoppwortliste — kleingeschrieben, für die Titel-Wortanalyse. */
export const STOPPWOERTER: string[] = [
  "der",
  "die",
  "das",
  "und",
  "mit",
  "für",
  "bei",
  "im",
  "am",
  "ein",
  "eine",
  "zu",
  "von",
  "an",
  "auf",
  "ist",
  "den",
  "des",
  "dem",
  "als",
  "auch",
  "aus",
  "um",
];

const STOPP_SET = new Set(STOPPWOERTER);

/**
 * Zählt die häufigsten Wörter über ALLE Termin-Titel (im Gegensatz zu
 * TagExtractionService/PersonExtractionService, die nur #Tags bzw. @Personen
 * betrachten — hier geht es um jedes Wort im Titel).
 * Kleinschreibung, Trennung an Nicht-Buchstaben (deutsche Umlaute/ß bleiben
 * erhalten), Wörter < 3 Zeichen und Stoppwörter werden ausgeschlossen.
 */
export function berechneWortHaeufigkeiten(
  events: KalenderEvent[],
  top = 10,
): WortHaeufigkeit[] {
  const zaehler = new Map<string, number>();
  for (const event of events) {
    if (!event.title) continue;
    const woerter = event.title
      .toLowerCase()
      .split(/[^a-zäöüß]+/i)
      .filter((wort) => wort.length >= 3 && !STOPP_SET.has(wort));
    for (const wort of woerter) {
      zaehler.set(wort, (zaehler.get(wort) ?? 0) + 1);
    }
  }
  return [...zaehler.entries()]
    .map(([wort, anzahl]) => ({ wort, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl || a.wort.localeCompare(b.wort))
    .slice(0, top);
}
