// SchlafService — reiner Schlafrechner nach 90-Minuten-Zyklen.
// Kein Speicher, keine React-Abhängigkeit, keine Mutation von Eingaben.

export const ZYKLUS_MIN = 90;
export const EINSCHLAF_DEFAULT_MIN = 15;
const TAG_MIN = 1440;

/** "HH:MM" -> Minuten seit 0 Uhr; null bei ungültiger Eingabe. */
export function parseUhr(s: string): number | null {
  if (typeof s !== "string") return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const stunden = Number(m[1]);
  const minuten = Number(m[2]);
  if (!Number.isFinite(stunden) || !Number.isFinite(minuten)) return null;
  if (stunden < 0 || stunden > 23 || minuten < 0 || minuten > 59) return null;
  return stunden * 60 + minuten;
}

/** Minuten (mod 1440) -> "HH:MM". */
export function formatUhr(minuten: number): string {
  if (!Number.isFinite(minuten)) return "00:00";
  const norm = ((Math.round(minuten) % TAG_MIN) + TAG_MIN) % TAG_MIN;
  const std = Math.floor(norm / 60);
  const min = norm % 60;
  return `${String(std).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

/**
 * Weckzeiten ab (einschlafUhr + einschlafMin): Zeiten nach 4, 5, 6 Zyklen
 * (aufsteigend). [] bei ungültiger Uhrzeit.
 */
export function weckzeiten(einschlafUhr: string, einschlafMin: number = EINSCHLAF_DEFAULT_MIN): string[] {
  const start = parseUhr(einschlafUhr);
  if (start === null) return [];
  const eingeschlafen = start + Math.max(0, einschlafMin);
  return [4, 5, 6].map((zyklen) => formatUhr(eingeschlafen + zyklen * ZYKLUS_MIN));
}

/**
 * Schlafenszeiten, um 6, 5, 4 Zyklen vor weckUhr (minus Einschlafdauer) ins Bett
 * zu gehen; absteigend nach Zyklen. [] bei ungültiger Uhrzeit.
 */
export function schlafenGehen(weckUhr: string, einschlafMin: number = EINSCHLAF_DEFAULT_MIN): string[] {
  const weck = parseUhr(weckUhr);
  if (weck === null) return [];
  const puffer = Math.max(0, einschlafMin);
  return [6, 5, 4].map((zyklen) => formatUhr(weck - zyklen * ZYKLUS_MIN - puffer));
}
