import type { Feiertag } from "./KalenderService";

export interface FeiertagsAbdeckung {
  gesamt: number;
  aufWochenende: number;
  aufWerktag: number;
}

/**
 * Berechnet, wie viele Feiertage eines Jahres auf ein Wochenende fallen
 * (aus Sicht "freier Tag" verschenkt) und wie viele auf einen Werktag
 * (echter zusätzlicher freier Tag).
 */
export function berechneFeiertagsAbdeckung(
  feiertageDesJahres: Feiertag[]
): FeiertagsAbdeckung {
  let aufWochenende = 0;
  let aufWerktag = 0;

  for (const f of feiertageDesJahres) {
    const tag = new Date(f.date).getDay();
    if (tag === 0 || tag === 6) {
      aufWochenende++;
    } else {
      aufWerktag++;
    }
  }

  return {
    gesamt: feiertageDesJahres.length,
    aufWochenende,
    aufWerktag,
  };
}
