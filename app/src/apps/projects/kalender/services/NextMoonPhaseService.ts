// Findet den nächsten Vollmond/Neumond ab einem Datum (exklusiv), rein deterministisch.
// Nutzt die stabile Mondphasen-Berechnung aus SeasonService, keine eigene Mond-Mathematik.

import { mondphase } from "./SeasonService";
import { iso } from "../../../../utils/date";

function findeNaechstesLabel(
  vonDatum: string,
  gesuchtesLabel: "Vollmond" | "Neumond",
  maxTageSuche: number
): string | null {
  const start = new Date(vonDatum);
  for (let i = 1; i <= maxTageSuche; i++) {
    const kandidat = new Date(start);
    kandidat.setDate(kandidat.getDate() + i);
    const kandidatIso = iso(kandidat);
    if (mondphase(kandidatIso).label === gesuchtesLabel) return kandidatIso;
  }
  return null;
}

export function findeNaechstenVollmond(vonDatum: string, maxTageSuche = 35): string | null {
  return findeNaechstesLabel(vonDatum, "Vollmond", maxTageSuche);
}

export function findeNaechstenNeumond(vonDatum: string, maxTageSuche = 35): string | null {
  return findeNaechstesLabel(vonDatum, "Neumond", maxTageSuche);
}
