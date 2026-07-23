/* ============================================================
 * 🧮 RED Kopfrechnen — Kopfrechen-Trainer (tools-Domäne).
 * Reine, testbare Aufgaben-Erzeugung + Prüfung. Die Zufallsquelle
 * `rng: () => number` ist injizierbar (Test deterministisch,
 * App = Math.random). Kein Speicher.
 * ============================================================ */

export type Rng = () => number;
const RNG: Rng = () => Math.random();
export type Op = "+" | "−" | "×" | "÷";
export type Stufe = 1 | 2 | 3;

export interface Aufgabe { a: number; b: number; op: Op; loesung: number; text: string; }

function intBis(max: number, min: number, rng: Rng): number {
  return min + Math.floor(rng() * (max - min + 1));
}

/** Aufgabe für eine Stufe erzeugen (Division ist immer aufgehend). */
export function generiereAufgabe(stufe: Stufe, rng: Rng = RNG): Aufgabe {
  const mk = (a: number, b: number, op: Op, loesung: number): Aufgabe => ({ a, b, op, loesung, text: `${a} ${op} ${b}` });

  if (stufe === 1) {
    // + und − bis 20, kein negatives Ergebnis
    const plus = rng() < 0.5;
    if (plus) { const a = intBis(15, 1, rng), b = intBis(20 - a, 1, rng); return mk(a, b, "+", a + b); }
    const a = intBis(20, 2, rng), b = intBis(a, 1, rng); return mk(a, b, "−", a - b);
  }
  if (stufe === 2) {
    // + − bis 100, × bis 10
    const w = rng();
    if (w < 0.4) { const a = intBis(90, 10, rng), b = intBis(99 - a, 1, rng); return mk(a, b, "+", a + b); }
    if (w < 0.7) { const a = intBis(99, 20, rng), b = intBis(a, 1, rng); return mk(a, b, "−", a - b); }
    const a = intBis(10, 2, rng), b = intBis(10, 2, rng); return mk(a, b, "×", a * b);
  }
  // Stufe 3: × bis 12, ÷ aufgehend, grössere +/−
  const w = rng();
  if (w < 0.35) { const a = intBis(12, 3, rng), b = intBis(12, 3, rng); return mk(a, b, "×", a * b); }
  if (w < 0.7) { const b = intBis(12, 2, rng), q = intBis(12, 2, rng); return mk(b * q, b, "÷", q); }
  const a = intBis(999, 100, rng), b = intBis(999 - a, 10, rng); return mk(a, b, "+", a + b);
}

/** Antwort prüfen (Zahl oder String). */
export function pruefe(aufgabe: Aufgabe, antwort: number | string): boolean {
  const n = typeof antwort === "number" ? antwort : parseFloat(String(antwort).replace(",", "."));
  return !isNaN(n) && n === aufgabe.loesung;
}

/** Punkte für eine richtige Antwort (Stufe × Serien-Bonus, gedeckelt). */
export function punkteFuer(stufe: Stufe, serie: number): number {
  return stufe * (1 + Math.min(serie, 10));
}
