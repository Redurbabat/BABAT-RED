import type { KalenderEvent, Kategorie } from "../../../../database/schema";

export interface KategorieTrend {
  catId: string;
  name: string;
  color: string;
  aktuellerMonat: number;
  vorherigerMonat: number;
  richtung: "steigend" | "fallend" | "gleich";
}

export function berechneKategorieTrend(
  aktuelleMonatsEvents: KalenderEvent[],
  vorherigeMonatsEvents: KalenderEvent[],
  kategorien: Pick<Kategorie, "id" | "name" | "color">[]
): KategorieTrend[] {
  const aktuellMap: Record<string, number> = {};
  aktuelleMonatsEvents.forEach((e) => {
    if (!e.catId) return;
    aktuellMap[e.catId] = (aktuellMap[e.catId] ?? 0) + 1;
  });

  const vorherMap: Record<string, number> = {};
  vorherigeMonatsEvents.forEach((e) => {
    if (!e.catId) return;
    vorherMap[e.catId] = (vorherMap[e.catId] ?? 0) + 1;
  });

  const catIds = new Set<string>([...Object.keys(aktuellMap), ...Object.keys(vorherMap)]);

  const ergebnisse: KategorieTrend[] = [];
  catIds.forEach((catId) => {
    const kategorie = kategorien.find((k) => k.id === catId);
    const aktuellerMonat = aktuellMap[catId] ?? 0;
    const vorherigerMonat = vorherMap[catId] ?? 0;
    const richtung: KategorieTrend["richtung"] =
      aktuellerMonat > vorherigerMonat ? "steigend" : aktuellerMonat < vorherigerMonat ? "fallend" : "gleich";

    ergebnisse.push({
      catId,
      name: kategorie?.name ?? catId,
      color: kategorie?.color ?? "#888",
      aktuellerMonat,
      vorherigerMonat,
      richtung,
    });
  });

  ergebnisse.sort((a, b) => b.aktuellerMonat - a.aktuellerMonat);
  return ergebnisse;
}
