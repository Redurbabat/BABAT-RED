import type { KalenderEvent } from "../../../../database/schema";

export interface PeriodenVergleich {
  labelA: string;
  labelB: string;
  gesamtA: number;
  gesamtB: number;
  differenz: number;
  proKategorieA: Record<string, number>;
  proKategorieB: Record<string, number>;
  veraendertesKategorien: { catId: string; deltaCount: number }[];
}

function zaehleProKategorie(events: KalenderEvent[]): Record<string, number> {
  const zaehler: Record<string, number> = {};
  for (const ev of events) {
    if (!ev.catId) continue;
    zaehler[ev.catId] = (zaehler[ev.catId] ?? 0) + 1;
  }
  return zaehler;
}

export function comparePeriods(
  eventsA: KalenderEvent[],
  eventsB: KalenderEvent[],
  labelA: string,
  labelB: string
): PeriodenVergleich {
  const proKategorieA = zaehleProKategorie(eventsA);
  const proKategorieB = zaehleProKategorie(eventsB);

  const alleCatIds = new Set<string>([
    ...Object.keys(proKategorieA),
    ...Object.keys(proKategorieB),
  ]);

  const veraendertesKategorien = Array.from(alleCatIds)
    .map((catId) => ({
      catId,
      deltaCount: (proKategorieB[catId] ?? 0) - (proKategorieA[catId] ?? 0),
    }))
    .filter((eintrag) => eintrag.deltaCount !== 0)
    .sort((a, b) => Math.abs(b.deltaCount) - Math.abs(a.deltaCount));

  return {
    labelA,
    labelB,
    gesamtA: eventsA.length,
    gesamtB: eventsB.length,
    differenz: eventsB.length - eventsA.length,
    proKategorieA,
    proKategorieB,
    veraendertesKategorien,
  };
}
