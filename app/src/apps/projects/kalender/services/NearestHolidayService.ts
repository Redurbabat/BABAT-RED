import type { Feiertag } from "./KalenderService";

export interface NaechsterFeiertag {
  feiertag: Feiertag;
  tageEntfernt: number;
}

function tageDiff(a: string, b: string): number {
  const d1 = new Date(a + "T00:00:00").getTime();
  const d2 = new Date(b + "T00:00:00").getTime();
  return Math.round((d1 - d2) / 86400000);
}

/**
 * Findet aus einer Liste von Feiertagen (z. B. von `holidaysInRange`) jenen, der am
 * nächsten (heute oder in der Zukunft liegend) an `heute` liegt. Gibt null zurück,
 * wenn die Liste leer ist oder alle Feiertage in der Vergangenheit liegen.
 */
export function findeNaechstenFeiertag(
  feiertage: Feiertag[],
  heute: string,
): NaechsterFeiertag | null {
  let bester: Feiertag | null = null;
  let besteDiff = Infinity;

  for (const f of feiertage) {
    const diff = tageDiff(f.date, heute);
    if (diff < 0) continue;
    if (diff < besteDiff) {
      besteDiff = diff;
      bester = f;
    }
  }

  if (!bester) return null;

  return { feiertag: bester, tageEntfernt: besteDiff };
}
