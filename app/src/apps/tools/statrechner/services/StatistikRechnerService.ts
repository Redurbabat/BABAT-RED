/* ============================================================
 * 📊 RED Statistik — Kennzahlen einer Zahlenreihe (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** Kennzahlen einer Zahlenreihe. */
export interface Kennzahlen {
  anzahl: number;
  summe: number;
  mittel: number;
  median: number;
  min: number;
  max: number;
  spannweite: number;
  varianz: number;
  standardabweichung: number;
  modus: number[];
  q1: number;
  q3: number;
}

/**
 * Zerlegt einen Text in Zahlen. Trennt an Whitespace, Komma, Semikolon und
 * Zeilenumbrüchen. Wandelt ein Dezimalkomma in einen Punkt um. Ungültige
 * (NaN) Werte werden verworfen.
 */
export function parseZahlen(text: string): number[] {
  if (!text) return [];
  return text
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
    .map((t) => parseFloat(t.replace(",", ".")))
    .filter((n) => !Number.isNaN(n));
}

/** Quantil per linearer Interpolation über die bereits sortierte Liste. */
function quantil(sortiert: number[], p: number): number {
  const n = sortiert.length;
  if (n === 1) return sortiert[0];
  const pos = (n - 1) * p;
  const unten = Math.floor(pos);
  const frac = pos - unten;
  const untererWert = sortiert[unten];
  const obererWert = sortiert[Math.min(unten + 1, n - 1)];
  return untererWert + frac * (obererWert - untererWert);
}

/**
 * Berechnet alle Kennzahlen einer Zahlenreihe. Gibt bei leerer Liste `null`
 * zurück. Varianz/Standardabweichung als mittlere quadratische Abweichung
 * (Nenner n) wenn n>1, sonst 0 (kanonisches Lehrbuch-Beispiel:
 * [2,4,4,4,5,5,7,9] → Varianz 4, Standardabweichung 2). Modus = Wert(e) mit
 * höchster Häufigkeit; leeres Array wenn alle Häufigkeiten 1 sind. Median =
 * Mittel der zwei mittleren Werte bei gerader Anzahl.
 */
export function kennzahlen(zahlen: number[]): Kennzahlen | null {
  const n = zahlen.length;
  if (n === 0) return null;

  const sortiert = [...zahlen].sort((a, b) => a - b);
  const summe = zahlen.reduce((s, v) => s + v, 0);
  const mittel = summe / n;

  const median =
    n % 2 === 1
      ? sortiert[(n - 1) / 2]
      : (sortiert[n / 2 - 1] + sortiert[n / 2]) / 2;

  const min = sortiert[0];
  const max = sortiert[n - 1];
  const spannweite = max - min;

  const varianz =
    n > 1 ? zahlen.reduce((s, v) => s + (v - mittel) ** 2, 0) / n : 0;
  const standardabweichung = Math.sqrt(varianz);

  // Modus: höchste Häufigkeit; leer wenn alle gleich häufig (max = 1).
  const haeufig = new Map<number, number>();
  for (const v of zahlen) haeufig.set(v, (haeufig.get(v) ?? 0) + 1);
  let maxHaeuf = 0;
  for (const h of haeufig.values()) if (h > maxHaeuf) maxHaeuf = h;
  const modus =
    maxHaeuf <= 1
      ? []
      : [...haeufig.entries()]
          .filter(([, h]) => h === maxHaeuf)
          .map(([wert]) => wert)
          .sort((a, b) => a - b);

  const q1 = quantil(sortiert, 0.25);
  const q3 = quantil(sortiert, 0.75);

  return {
    anzahl: n,
    summe,
    mittel,
    median,
    min,
    max,
    spannweite,
    varianz,
    standardabweichung,
    modus,
    q1,
    q3,
  };
}

/** Formatiert eine Zahl im CH-Format mit maximal `d` Nachkommastellen (Standard 3). */
export function fmt(n: number, d?: number): string {
  return n.toLocaleString("de-CH", { maximumFractionDigits: d ?? 3 });
}
