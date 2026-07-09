import type { KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

/**
 * Findet den nächsten Tag ohne Termine, ausgehend vom Tag NACH `vonDatum`.
 * `events` ist bereits eine flache, expandierte Liste einzelner Vorkommen
 * (kein Wiederholungs-Handling hier). Sucht maximal `maxTageSuche` Tage weit.
 */
export function findeNaechstenFreienTag(
  events: KalenderEvent[],
  vonDatum: string,
  maxTageSuche = 90,
): string | null {
  const belegteTage = new Set(events.map((e) => e.date));
  const [y, m, d] = vonDatum.split("-").map(Number);
  const start = new Date(y, (m ?? 1) - 1, d ?? 1);

  for (let i = 1; i <= maxTageSuche; i++) {
    const kandidat = new Date(start);
    kandidat.setDate(kandidat.getDate() + i);
    const kandidatIso = iso(kandidat);
    if (!belegteTage.has(kandidatIso)) {
      return kandidatIso;
    }
  }

  return null;
}
