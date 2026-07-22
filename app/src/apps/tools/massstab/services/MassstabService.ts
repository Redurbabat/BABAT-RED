/* ============================================================
 * 📏 RED Maßstab & Gefälle — Plan-Maßstab und Gefälle (tools-Domäne).
 * Reine, testbare Funktionen. Kein Speicher.
 * ============================================================ */

/** Plan-Länge in reale Länge umrechnen (z. B. 2 cm bei 1:50 -> 100 cm). */
export function planZuReal(planLaenge: number, nenner: number): number {
  return planLaenge * nenner;
}

/** Reale Länge in Plan-Länge umrechnen; nenner=0 -> NaN. */
export function realZuPlan(realLaenge: number, nenner: number): number {
  if (nenner === 0) return NaN;
  return realLaenge / nenner;
}

/** Gefälle in Prozent aus Höhe und Länge; laenge=0 -> NaN. */
export function gefaelleProzent(hoehe: number, laenge: number): number {
  if (laenge === 0) return NaN;
  return (hoehe / laenge) * 100;
}

/** Prozent-Gefälle in Grad umrechnen. */
export function prozentZuGrad(prozent: number): number {
  return (Math.atan(prozent / 100) * 180) / Math.PI;
}

/** Grad-Gefälle in Prozent umrechnen. */
export function gradZuProzent(grad: number): number {
  return Math.tan((grad * Math.PI) / 180) * 100;
}

/** Höhenunterschied aus Länge und Prozent-Gefälle. */
export function hoeheAusProzent(laenge: number, prozent: number): number {
  return (laenge * prozent) / 100;
}

/** Schweizer Zahlenformat mit begrenzten Nachkommastellen. */
export function fmt(n: number, d?: number): string {
  return n.toLocaleString("de-CH", { maximumFractionDigits: d ?? 2 });
}
