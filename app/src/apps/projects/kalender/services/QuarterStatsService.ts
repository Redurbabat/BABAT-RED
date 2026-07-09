import type { KalenderEvent } from "../../../../database/schema";

export interface QuartalsStatistik {
  quartal: 1 | 2 | 3 | 4;
  anzahl: number;
}

function quartalVonMonat(monat: number): 1 | 2 | 3 | 4 {
  if (monat <= 3) return 1;
  if (monat <= 6) return 2;
  if (monat <= 9) return 3;
  return 4;
}

/**
 * Bucketet eine bereits expandierte Liste von Jahres-Termin-Vorkommen nach Quartal.
 * Gibt immer alle 4 Quartale zurück (auch mit anzahl 0), in Reihenfolge 1→4.
 */
export function berechneQuartalsStatistik(jahresEvents: KalenderEvent[]): QuartalsStatistik[] {
  const zaehler: Record<1 | 2 | 3 | 4, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };

  for (const ev of jahresEvents) {
    const monat = Number(ev.date?.slice(5, 7));
    if (!monat || monat < 1 || monat > 12) continue;
    const q = quartalVonMonat(monat);
    zaehler[q] += 1;
  }

  return [1, 2, 3, 4].map((quartal) => ({
    quartal: quartal as 1 | 2 | 3 | 4,
    anzahl: zaehler[quartal as 1 | 2 | 3 | 4],
  }));
}
