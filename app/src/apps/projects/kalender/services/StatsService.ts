import type { KalenderEvent, Kategorie } from "../../../../database/schema";
import { weekday } from "../../../../utils/date";

export interface KalenderJahresStatistik {
  jahr: number;
  gesamt: number;
  proMonat: number[];
  proWochentag: Record<string, number>;
  meisterTag: { date: string; count: number } | null;
  proKategorie: { catId: string; name: string; color: string; count: number }[];
  durchschnittProWoche: number;
}

const WOCHEN_PRO_JAHR = 52.1785;

export function computeYearStats(
  events: KalenderEvent[],
  kategorien: Pick<Kategorie, "id" | "name" | "color">[],
  year: number
): KalenderJahresStatistik {
  const prefix = `${year}-`;
  const jahresEvents = events.filter((e) => e.date.startsWith(prefix));

  const proMonat = new Array(12).fill(0);
  const proWochentag: Record<string, number> = {};
  const proTag: Record<string, number> = {};
  const proKategorieMap: Record<string, number> = {};

  jahresEvents.forEach((e) => {
    const monatIndex = +e.date.slice(5, 7) - 1;
    if (monatIndex >= 0 && monatIndex < 12) proMonat[monatIndex]++;

    const tagName = weekday(e.date);
    proWochentag[tagName] = (proWochentag[tagName] || 0) + 1;

    proTag[e.date] = (proTag[e.date] || 0) + 1;

    const catId = e.catId || "";
    if (catId) proKategorieMap[catId] = (proKategorieMap[catId] || 0) + 1;
  });

  let meisterTag: { date: string; count: number } | null = null;
  Object.keys(proTag).forEach((date) => {
    const count = proTag[date];
    if (!meisterTag || count > meisterTag.count) meisterTag = { date, count };
  });

  const proKategorie = kategorien
    .map((k) => ({
      catId: k.id,
      name: k.name,
      color: k.color,
      count: proKategorieMap[k.id] || 0,
    }))
    .filter((k) => k.count > 0)
    .sort((a, b) => b.count - a.count);

  const gesamt = jahresEvents.length;
  const durchschnittProWoche = Math.round((gesamt / WOCHEN_PRO_JAHR) * 10) / 10;

  return {
    jahr: year,
    gesamt,
    proMonat,
    proWochentag,
    meisterTag,
    proKategorie,
    durchschnittProWoche,
  };
}
