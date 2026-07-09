// Deterministische, rein mathematische Jahreszeiten- und Mondphasen-Berechnung.
// Keine externen APIs, keine Seiteneffekte.

export type Jahreszeit = "Frühling" | "Sommer" | "Herbst" | "Winter";

/**
 * Meteorologische Jahreszeit (Nordhalbkugel) aus einem "YYYY-MM-DD"-String.
 * Frühling: März–Mai · Sommer: Juni–August · Herbst: September–November · Winter: Dezember–Februar.
 */
export function berechneJahreszeit(dateIso: string): Jahreszeit {
  const monat = Number(dateIso.slice(5, 7));
  if (monat >= 3 && monat <= 5) return "Frühling";
  if (monat >= 6 && monat <= 8) return "Sommer";
  if (monat >= 9 && monat <= 11) return "Herbst";
  return "Winter";
}

export interface Mondphase {
  phase: number;
  label: string;
  emoji: string;
}

const SYNODISCHER_MONAT = 29.53058867;
const REFERENZ_NEUMOND = "2000-01-06T00:00:00";

/**
 * Grobe Mondphasen-Näherung über den synodischen Monat.
 * `phase` liegt in [0,1): 0 = Neumond, 0.5 = Vollmond.
 */
export function mondphase(dateIso: string): Mondphase {
  const ziel = new Date(dateIso + "T00:00:00");
  const referenz = new Date(REFERENZ_NEUMOND);
  const tageSeitReferenz = Math.floor((ziel.getTime() - referenz.getTime()) / 86400000);

  const modulo = tageSeitReferenz % SYNODISCHER_MONAT;
  const phase = ((modulo % SYNODISCHER_MONAT) + SYNODISCHER_MONAT) % SYNODISCHER_MONAT / SYNODISCHER_MONAT;

  if (phase < 0.0625 || phase >= 0.9375) return { phase, label: "Neumond", emoji: "🌑" };
  if (phase < 0.1875) return { phase, label: "Zunehmende Sichel", emoji: "🌒" };
  if (phase < 0.3125) return { phase, label: "Erstes Viertel", emoji: "🌓" };
  if (phase < 0.4375) return { phase, label: "Zunehmender Mond", emoji: "🌔" };
  if (phase < 0.5625) return { phase, label: "Vollmond", emoji: "🌕" };
  if (phase < 0.6875) return { phase, label: "Abnehmender Mond", emoji: "🌖" };
  if (phase < 0.8125) return { phase, label: "Letztes Viertel", emoji: "🌗" };
  return { phase, label: "Abnehmende Sichel", emoji: "🌘" };
}
