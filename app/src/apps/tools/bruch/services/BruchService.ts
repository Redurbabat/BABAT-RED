/* ============================================================
 * ➗ RED Bruchrechner — Brüche rechnen & kürzen (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** Ein Bruch mit Zähler (z) und Nenner (n). */
export interface Bruch {
  z: number;
  n: number;
}

/**
 * Grösster gemeinsamer Teiler (euklidisch, vorzeichenlos).
 * ggT(0,0) = 0.
 */
export function ggT(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

/**
 * Kürzt einen Bruch vollständig. Der Nenner wird immer positiv gemacht
 * (Vorzeichen wandert in den Zähler). Bei Nenner 0 wird der Bruch
 * unverändert zurückgegeben.
 */
export function kuerze(b: Bruch): Bruch {
  if (b.n === 0) return b;
  let z = b.z;
  let n = b.n;
  if (n < 0) {
    z = -z;
    n = -n;
  }
  const g = ggT(z, n);
  if (g === 0) return { z: 0, n };
  return { z: z / g, n: n / g };
}

/**
 * Rechnet zwei Brüche mit dem Operator +, −, × oder ÷.
 * Gibt null zurück bei Nenner 0 in einem Eingabebruch oder bei
 * Division durch einen Bruch mit Zähler 0. Ergebnis ist gekürzt.
 */
export function rechne(a: Bruch, op: "+" | "−" | "×" | "÷", b: Bruch): Bruch | null {
  if (a.n === 0 || b.n === 0) return null;
  let z: number;
  let n: number;
  switch (op) {
    case "+":
      z = a.z * b.n + b.z * a.n;
      n = a.n * b.n;
      break;
    case "−":
      z = a.z * b.n - b.z * a.n;
      n = a.n * b.n;
      break;
    case "×":
      z = a.z * b.z;
      n = a.n * b.n;
      break;
    case "÷":
      if (b.z === 0) return null;
      z = a.z * b.n;
      n = a.n * b.z;
      break;
    default:
      return null;
  }
  return kuerze({ z, n });
}

/** Bruch als Dezimalzahl. */
export function alsDezimal(b: Bruch): number {
  if (b.n === 0) return NaN;
  return b.z / b.n;
}

/** Bruch als Prozentwert. */
export function alsProzent(b: Bruch): number {
  if (b.n === 0) return NaN;
  return (b.z / b.n) * 100;
}

/**
 * Bruch als gemischte Zahl, z. B. "2 1/3" oder "-2 1/3".
 * Ganze Zahl ohne Bruchteil, reiner Bruch ohne Ganzteil.
 */
export function alsGemischt(b: Bruch): string {
  if (b.n === 0) return "—";
  const g = kuerze(b);
  const neg = g.z < 0;
  const zAbs = Math.abs(g.z);
  const ganz = Math.trunc(zAbs / g.n);
  const rest = zAbs % g.n;
  const vz = neg ? "-" : "";
  if (rest === 0) return `${vz}${ganz}`;
  if (ganz === 0) return `${vz}${rest}/${g.n}`;
  return `${vz}${ganz} ${rest}/${g.n}`;
}
