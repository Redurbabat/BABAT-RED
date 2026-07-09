import type { KalenderEvent, Kategorie } from "../../../../database/schema";

/**
 * Unterschied zu CategoryTrendService.ts: Jenes sortiert nach der absoluten
 * Anzahl im aktuellen Monat und liefert nur eine Richtung (steigend/fallend/
 * gleich). Dieser Service beantwortet gezielt „welche Kategorie ist am
 * meisten GEWACHSEN" — sortiert nach der Differenz (veraenderung) absteigend,
 * damit der stärkste Zuwachs immer an Position 0 steht (auch wenn diese
 * Kategorie insgesamt noch klein ist).
 */
export interface KategorieWachstum {
  catId: string;
  name: string;
  diesenMonat: number;
  letztenMonat: number;
  veraenderung: number;
}

export function berechneKategorieWachstum(
  aktuellerMonatEvents: KalenderEvent[],
  vorherigerMonatEvents: KalenderEvent[],
  kategorien: Kategorie[]
): KategorieWachstum[] {
  const zaehleProKategorie = (events: KalenderEvent[]): Record<string, number> => {
    const zaehlung: Record<string, number> = {};
    events.forEach((event) => {
      if (!event.catId) return;
      zaehlung[event.catId] = (zaehlung[event.catId] ?? 0) + 1;
    });
    return zaehlung;
  };

  const diesenMonatZaehlung = zaehleProKategorie(aktuellerMonatEvents);
  const letztenMonatZaehlung = zaehleProKategorie(vorherigerMonatEvents);

  const ergebnisse: KategorieWachstum[] = kategorien.map((kategorie) => {
    const diesenMonat = diesenMonatZaehlung[kategorie.id] ?? 0;
    const letztenMonat = letztenMonatZaehlung[kategorie.id] ?? 0;
    return {
      catId: kategorie.id,
      name: kategorie.name,
      diesenMonat,
      letztenMonat,
      veraenderung: diesenMonat - letztenMonat,
    };
  });

  ergebnisse.sort((a, b) => b.veraenderung - a.veraenderung);
  return ergebnisse;
}
