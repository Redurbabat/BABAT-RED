// KraftService — reine Kraft-/Trainings-Rechner (kein Speicher).

export type Formel = "epley" | "brzycki";

/**
 * Schätzt das Ein-Wiederholungs-Maximum (1RM).
 * epley:   g * (1 + r/30)
 * brzycki: g * 36 / (37 - r)
 * r === 1 -> g (exakt das Gewicht).
 * Ungültig (g <= 0, r < 1, bei brzycki r >= 37) -> NaN.
 */
export function einRepMax(gewicht: number, wiederholungen: number, formel: Formel): number {
  if (!Number.isFinite(gewicht) || !Number.isFinite(wiederholungen)) return NaN;
  if (gewicht <= 0 || wiederholungen < 1) return NaN;
  if (wiederholungen === 1) return gewicht;
  if (formel === "epley") return gewicht * (1 + wiederholungen / 30);
  // brzycki
  if (wiederholungen >= 37) return NaN;
  return (gewicht * 36) / (37 - wiederholungen);
}

/** Prozent-Tabelle von 100 % bis 50 % in 5-%-Schritten. Gewicht auf 0.5 gerundet. */
export function prozentTabelle(oneRm: number): { prozent: number; gewicht: number }[] {
  if (!Number.isFinite(oneRm) || oneRm <= 0) return [];
  const zeilen: { prozent: number; gewicht: number }[] = [];
  for (let p = 100; p >= 50; p -= 5) {
    const roh = (oneRm * p) / 100;
    const gewicht = Math.round(roh * 2) / 2;
    zeilen.push({ prozent: p, gewicht });
  }
  return zeilen;
}

/**
 * Scheiben pro Seite für ein Zielgewicht (greedy, absteigend).
 * (ziel - stange) / 2 pro Seite; Rest, der nicht exakt passt, wird ignoriert.
 * Leer, wenn ziel <= stange.
 */
export function scheibenProSeite(zielGewicht: number, stangeGewicht: number, verfuegbar: number[]): number[] {
  if (!Number.isFinite(zielGewicht) || !Number.isFinite(stangeGewicht)) return [];
  if (zielGewicht <= stangeGewicht) return [];
  let rest = (zielGewicht - stangeGewicht) / 2;
  const scheiben = [...verfuegbar].filter((s) => s > 0).sort((a, b) => b - a);
  const ergebnis: number[] = [];
  const eps = 1e-9;
  for (const s of scheiben) {
    while (rest + eps >= s) {
      ergebnis.push(s);
      rest -= s;
    }
  }
  return ergebnis;
}

/** Zahl im de-CH-Format. */
export function fmt(n: number, d = 1): string {
  if (!Number.isFinite(n)) return "–";
  return n.toLocaleString("de-CH", { minimumFractionDigits: 0, maximumFractionDigits: d });
}
