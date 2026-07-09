import type { KalenderEvent } from "../../../../database/schema";

export interface OrtHaeufigkeit {
  ort: string;
  anzahl: number;
}

export function haeufigeOrte(
  events: KalenderEvent[],
  max = 8
): OrtHaeufigkeit[] {
  const zaehler = new Map<string, number>();
  for (const ev of events) {
    const ort = (ev.ort ?? "").trim();
    if (!ort) continue;
    zaehler.set(ort, (zaehler.get(ort) ?? 0) + 1);
  }
  return Array.from(zaehler.entries())
    .map(([ort, anzahl]) => ({ ort, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl)
    .slice(0, max);
}
