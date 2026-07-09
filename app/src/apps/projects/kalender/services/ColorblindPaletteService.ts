// Farbenblind-sichere (deuteranopie-/protanopie-freundliche) Palette für den Kalender.
// Basiert auf der bekannten Okabe-Ito/Wong kategorialen Palette.

const COLORBLIND_SICHERE_PALETTE: string[] = [
  "#0173B2", "#DE8F05", "#029E73", "#D55E00", "#CC78BC",
  "#CA9161", "#FBAFE4", "#949494", "#ECE133", "#56B4E9",
];

/**
 * Liefert die farbenblind-sichere Farbe für einen gegebenen Index.
 * Wraps automatisch um, falls mehr Kategorien als Palettenfarben existieren.
 */
export function farbeFuerIndex(index: number): string {
  const laenge = COLORBLIND_SICHERE_PALETTE.length;
  const sicherIndex = ((index % laenge) + laenge) % laenge;
  return COLORBLIND_SICHERE_PALETTE[sicherIndex];
}

/**
 * Bildet eine reine Anzeige-Zuordnung Kategorie-ID → farbenblind-sichere Farbe.
 * Ignoriert die ursprüngliche `color` der Kategorie bewusst; verändert keine
 * gespeicherten Daten, nur eine Overlay-Map für die Darstellung.
 */
export function remapKategorienFarben(
  kategorien: { id: string; name: string; color: string }[]
): Record<string, string> {
  const zuordnung: Record<string, string> = {};
  kategorien.forEach((kategorie, index) => {
    zuordnung[kategorie.id] = farbeFuerIndex(index);
  });
  return zuordnung;
}
