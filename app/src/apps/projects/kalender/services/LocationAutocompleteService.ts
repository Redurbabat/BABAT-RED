import type { OrtHaeufigkeit } from "./HaeufigeOrteService";

/**
 * Filtert bereits bekannte Orte (mit Häufigkeit) nach der aktuellen Eingabe
 * für ein Autocomplete-Dropdown beim Anlegen/Bearbeiten eines Termins.
 *
 * - Leere Eingabe: liefert die `max` häufigsten Orte (Reihenfolge von `alleOrte` bleibt erhalten).
 * - Sonst: liefert Orte, deren Name (kleingeschrieben) mit der Eingabe (kleingeschrieben) beginnt,
 *   ohne einen exakten (case-insensitiven) Treffer zur Eingabe selbst.
 */
export function filtereOrtsVorschlaege(
  alleOrte: OrtHaeufigkeit[],
  eingabe: string,
  max = 5
): string[] {
  const suchtext = eingabe.trim().toLowerCase();

  if (!suchtext) {
    return alleOrte.slice(0, max).map((o) => o.ort);
  }

  return alleOrte
    .filter((o) => {
      const ort = o.ort.toLowerCase();
      if (ort === suchtext) return false;
      return ort.startsWith(suchtext);
    })
    .slice(0, max)
    .map((o) => o.ort);
}
