// Deterministische, rein mathematische Berechnung der Woche innerhalb der laufenden Jahreszeit.
// Keine externen APIs, keine Seiteneffekte.

import { berechneJahreszeit } from "./SeasonService";

/**
 * Wochennummer (1-indiziert) innerhalb der aktuellen meteorologischen Jahreszeit.
 * Winter beginnt am 1. Dezember und reicht über den Jahreswechsel — bei Januar/Februar
 * liegt der Saisonstart daher im Vorjahr.
 */
export function berechneWocheDerSaison(dateIso: string): number {
  const jahr = Number(dateIso.slice(0, 4));
  const monat = Number(dateIso.slice(5, 7));
  const tag = Number(dateIso.slice(8, 10));

  const jahreszeit = berechneJahreszeit(dateIso);

  let startJahr = jahr;
  let startMonat: number;
  if (jahreszeit === "Frühling") startMonat = 2; // März (0-indiziert)
  else if (jahreszeit === "Sommer") startMonat = 5; // Juni
  else if (jahreszeit === "Herbst") startMonat = 8; // September
  else {
    startMonat = 11; // Dezember
    if (monat === 1 || monat === 2) startJahr = jahr - 1;
  }

  const start = new Date(startJahr, startMonat, 1);
  const ziel = new Date(jahr, monat - 1, tag);

  const tageSeitStart = Math.floor((ziel.getTime() - start.getTime()) / 86400000);
  return Math.floor(tageSeitStart / 7) + 1;
}
