import type { KalenderEvent } from "../../../../database/schema";

export interface HeatmapTag {
  date: string;
  anzahl: number;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function istSchaltjahr(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

const TAGE_PRO_MONAT = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function alleTageDesJahres(year: number): string[] {
  const tage: string[] = [];
  const tageProMonat = TAGE_PRO_MONAT.slice();
  if (istSchaltjahr(year)) tageProMonat[1] = 29;
  for (let monat = 0; monat < 12; monat++) {
    for (let tag = 1; tag <= tageProMonat[monat]; tag++) {
      tage.push(`${year}-${pad2(monat + 1)}-${pad2(tag)}`);
    }
  }
  return tage;
}

/**
 * Zählt für jeden Kalendertag eines Jahres, wie viele Termine daran liegen
 * (Start- bis Enddatum, sofern `endDate` gesetzt ist). Liefert für jeden
 * Tag von 1. Jan bis 31. Dez einen Eintrag, chronologisch sortiert.
 */
export function berechneJahresHeatmap(events: KalenderEvent[], year: number): HeatmapTag[] {
  const tage = alleTageDesJahres(year);
  const zaehler = new Map<string, number>();
  for (const tag of tage) zaehler.set(tag, 0);

  const vonJahr = `${year}-01-01`;
  const bisJahr = `${year}-12-31`;

  for (const event of events) {
    if (!event.date) continue;
    const start = event.date;
    const ende = event.endDate && event.endDate >= start ? event.endDate : start;
    // Auf das Zieljahr begrenzen (String-Vergleich reicht bei ISO-Daten YYYY-MM-DD).
    const von = start < vonJahr ? vonJahr : start;
    const bis = ende > bisJahr ? bisJahr : ende;
    if (von > bis) continue;

    for (const tag of tage) {
      if (tag >= von && tag <= bis) {
        zaehler.set(tag, (zaehler.get(tag) ?? 0) + 1);
      }
    }
  }

  return tage.map((date) => ({ date, anzahl: zaehler.get(date) ?? 0 }));
}
