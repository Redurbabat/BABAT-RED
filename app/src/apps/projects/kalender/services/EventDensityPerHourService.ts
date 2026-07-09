import type { KalenderEvent } from "../../../../database/schema";

export interface StundenDichte {
  stunde: number;
  anzahl: number;
  anteil: number;
}

/**
 * Bucketet Termine nach Tagesstunde (0-23, basierend auf event.time "HH:MM",
 * lokal geparst — Termine ohne auswertbare Zeit werden übersprungen) und
 * liefert alle 24 Stunden (auch mit anzahl=0) mit `anteil` (0-100) relativ
 * zur belebtesten Stunde, für Balkenhöhen. Rein/deterministisch.
 */
export function berechneStundenDichte(events: KalenderEvent[]): StundenDichte[] {
  const anzahlProStunde = new Array(24).fill(0) as number[];

  for (const event of events) {
    const zeit = event?.time;
    if (!zeit) continue;
    const match = /^(\d{1,2}):(\d{2})$/.exec(zeit.trim());
    if (!match) continue;
    const stunde = Number(match[1]);
    if (!Number.isInteger(stunde) || stunde < 0 || stunde > 23) continue;
    anzahlProStunde[stunde] += 1;
  }

  const maxAnzahl = Math.max(0, ...anzahlProStunde);

  return anzahlProStunde.map((anzahl, stunde) => ({
    stunde,
    anzahl,
    anteil: maxAnzahl > 0 ? (anzahl / maxAnzahl) * 100 : 0,
  }));
}
