/* ============================================================
 * 💰 RED Sparziel — Sparziel-Rechner (finance-Domäne).
 * Reine, testbare Finanz-Formeln (monatliche Verzinsung). Kein
 * Speicher. Ergänzt den bestehenden Finance-Space (Sparpläne/Kredite).
 * ============================================================ */

const monatsZins = (zinsPa: number) => zinsPa / 1200;

/** Endkapital nach `monate` bei Startkapital + monatlicher Rate (+ Zins p.a.). */
export function endkapital(start: number, rate: number, monate: number, zinsPa: number): number {
  const n = Math.max(0, Math.floor(monate));
  const i = monatsZins(zinsPa);
  if (i === 0) return start + rate * n;
  const faktor = Math.pow(1 + i, n);
  return start * faktor + rate * ((faktor - 1) / i);
}

/** Nötige Monatsrate, um `ziel` in `monate` zu erreichen (mit Startkapital + Zins). */
export function rateFuerZiel(ziel: number, start: number, monate: number, zinsPa: number): number | null {
  const n = Math.floor(monate);
  if (n <= 0) return null;
  const i = monatsZins(zinsPa);
  const faktor = Math.pow(1 + i, n);
  const fvStart = start * faktor;
  if (fvStart >= ziel) return 0; // Startkapital reicht schon
  const rate = i === 0 ? (ziel - start) / n : (ziel - fvStart) / ((faktor - 1) / i);
  return Math.max(0, rate);
}

/** Monate bis `ziel` bei fester Rate (Simulation, Deckel 1200 Monate = 100 Jahre). */
export function monateBisZiel(ziel: number, start: number, rate: number, zinsPa: number): number | null {
  if (start >= ziel) return 0;
  const i = monatsZins(zinsPa);
  let saldo = start;
  for (let n = 1; n <= 1200; n++) {
    saldo = saldo * (1 + i) + rate;
    if (saldo >= ziel) return n;
  }
  return null; // in 100 Jahren nicht erreichbar
}

/** Summe der Einzahlungen (Start + alle Raten). */
export function eingezahlt(start: number, rate: number, monate: number): number {
  return start + rate * Math.max(0, Math.floor(monate));
}

/** CHF-Format. */
export function chf(n: number): string {
  if (!isFinite(n)) return "—";
  return n.toLocaleString("de-CH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Monate → „2 Jahre 3 Monate". */
export function dauerText(monate: number): string {
  const j = Math.floor(monate / 12), m = monate % 12;
  const teile: string[] = [];
  if (j) teile.push(`${j} Jahr${j === 1 ? "" : "e"}`);
  if (m) teile.push(`${m} Monat${m === 1 ? "" : "e"}`);
  return teile.join(" ") || "0 Monate";
}
