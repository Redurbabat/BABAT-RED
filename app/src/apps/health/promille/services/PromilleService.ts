// PromilleService — Blutalkohol grob nach Widmark schätzen.
// REIN (keine React-Imports, kein Speicher). Nur informativ.

const DICHTE_ETHANOL = 0.789; // g/ml
const ABBAU_PRO_STUNDE = 0.15; // ‰ pro Stunde
const R_MANN = 0.68;
const R_FRAU = 0.55;

/** Reiner Alkohol in Gramm: ml * Vol-%/100 * Dichte Ethanol. */
export function alkoholGramm(getraenkMl: number, volProzent: number): number {
  if (!Number.isFinite(getraenkMl) || !Number.isFinite(volProzent)) return NaN;
  if (getraenkMl <= 0 || volProzent <= 0) return 0;
  return getraenkMl * (volProzent / 100) * DICHTE_ETHANOL;
}

/** Widmark: A / (r * m). Ungültige Eingaben -> NaN. */
export function promille(
  alkoholGrammWert: number,
  gewichtKg: number,
  geschlecht: "m" | "w",
): number {
  if (!Number.isFinite(alkoholGrammWert) || !Number.isFinite(gewichtKg)) return NaN;
  if (alkoholGrammWert < 0 || gewichtKg <= 0) return NaN;
  const r = geschlecht === "w" ? R_FRAU : R_MANN;
  return alkoholGrammWert / (r * gewichtKg);
}

/** Promille nach n Stunden Abbau (0.15 ‰/h), nie unter 0. */
export function promilleNach(promilleStart: number, stunden: number): number {
  if (!Number.isFinite(promilleStart) || !Number.isFinite(stunden)) return NaN;
  const rest = promilleStart - ABBAU_PRO_STUNDE * Math.max(0, stunden);
  return rest < 0 ? 0 : rest;
}

/** Stunden bis der Wert (rechnerisch) auf 0 abgebaut ist. */
export function abbauZeitStunden(promilleWert: number): number {
  if (!Number.isFinite(promilleWert)) return NaN;
  if (promilleWert <= 0) return 0;
  return promilleWert / ABBAU_PRO_STUNDE;
}

/** Zahl mit fester Nachkommastelle formatieren (Standard 2). */
export function fmt(n: number, d: number = 2): string {
  if (!Number.isFinite(n)) return "–";
  return n.toFixed(d);
}
