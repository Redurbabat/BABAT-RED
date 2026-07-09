import type { TagHaeufigkeit } from "./TagExtractionService";

/** Kleinste und größte Schriftgröße (px) in der Tag-Wolke. */
const MIN_GROESSE = 12;
const MAX_GROESSE = 32;

export interface TagWolkenEintrag {
  tag: string;
  anzahl: number;
  groesse: number;
}

/**
 * Berechnet aus den Tag-Häufigkeiten eine Tag-Wolke: jeder Tag bekommt eine
 * Schriftgröße zwischen MIN_GROESSE und MAX_GROESSE, linear skaliert zwischen
 * dem kleinsten und größten `anzahl`-Wert der übergebenen Liste. Haben alle
 * Tags die gleiche Häufigkeit (oder gibt es nur einen), bekommen sie alle eine
 * mittlere Größe.
 *
 * Sortierung: alphabetisch nach Tag, damit das Layout beim erneuten Berechnen
 * (z. B. nach einem Filter-Wechsel) stabil bleibt und Tags nicht "springen".
 */
export function berechneTagWolke(haeufigkeiten: TagHaeufigkeit[]): TagWolkenEintrag[] {
  if (haeufigkeiten.length === 0) return [];

  const anzahlen = haeufigkeiten.map((h) => h.anzahl);
  const min = Math.min(...anzahlen);
  const max = Math.max(...anzahlen);
  const spanne = max - min;

  return haeufigkeiten
    .map(({ tag, anzahl }) => {
      const groesse =
        spanne === 0
          ? (MIN_GROESSE + MAX_GROESSE) / 2
          : MIN_GROESSE + ((anzahl - min) / spanne) * (MAX_GROESSE - MIN_GROESSE);
      return { tag, anzahl, groesse: Math.round(groesse) };
    })
    .sort((a, b) => a.tag.localeCompare(b.tag, "de"));
}
