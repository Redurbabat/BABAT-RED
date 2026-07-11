import type { KalenderEvent } from "../../../../database/schema";
import { alleTagsEines } from "./TagExtractionService";

/**
 * Schlägt #Tags vor, während ein neuer Termin-Titel getippt wird.
 * Basiert auf simplem Wort-Overlap zwischen `neuerTitel` und den Titeln
 * vergangener Termine, die bereits #Tags tragen.
 */
export function schlageTagsVor(
  alleEvents: KalenderEvent[],
  neuerTitel: string,
  max = 3,
): string[] {
  const titelKlein = (neuerTitel || "").toLowerCase();
  const woerter = titelKlein
    .split(/[^\p{L}\d]+/u)
    .filter((w) => w.length >= 3);

  if (woerter.length === 0) return [];

  const bereitsImTitel = new Set(
    [...titelKlein.matchAll(/#([\p{L}\d_-]+)/gu)].map((m) => m[1].toLowerCase()),
  );

  const zaehler = new Map<string, number>();

  for (const event of alleEvents) {
    const eventTitelKlein = (event.title || "").toLowerCase();
    if (!eventTitelKlein) continue;

    const passt = woerter.some((wort) => eventTitelKlein.includes(wort));
    if (!passt) continue;

    for (const tag of alleTagsEines(event)) {
      if (bereitsImTitel.has(tag)) continue;
      zaehler.set(tag, (zaehler.get(tag) ?? 0) + 1);
    }
  }

  return [...zaehler.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([tag]) => tag);
}
