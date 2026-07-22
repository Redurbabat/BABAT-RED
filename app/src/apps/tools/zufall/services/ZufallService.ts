/* ============================================================
 * 🎲 RED Zufall & Entscheider — Zufalls-Werkzeuge (tools-Domäne).
 * Reine, testbare Funktionen. Die Zufallsquelle `rng: () => number`
 * (0..1) ist injizierbar → im Test deterministisch, in der App = Math.random.
 * Kein Speicher, keine Seiteneffekte.
 * ============================================================ */

export type Rng = () => number;
const RNG: Rng = () => Math.random();

/** Ganzzahl in [min, max] (beide inklusive). */
export function zufallsInt(min: number, max: number, rng: Rng = RNG): number {
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  return lo + Math.floor(rng() * (hi - lo + 1));
}

/** Würfelwürfe: `anzahl` Würfel mit `seiten` Seiten → Einzelwerte + Summe. */
export function wuerfel(seiten: number, anzahl: number, rng: Rng = RNG): { werte: number[]; summe: number } {
  const s = Math.max(2, Math.floor(seiten) || 6);
  const n = Math.max(1, Math.min(20, Math.floor(anzahl) || 1));
  const werte = Array.from({ length: n }, () => zufallsInt(1, s, rng));
  return { werte, summe: werte.reduce((a, b) => a + b, 0) };
}

/** Münzwurf. */
export function muenze(rng: Rng = RNG): "Kopf" | "Zahl" {
  return rng() < 0.5 ? "Kopf" : "Zahl";
}

/** Ein Element aus einer Liste auslosen (leere Liste → null). */
export function ausLosen<T>(liste: T[], rng: Rng = RNG): T | null {
  if (!liste.length) return null;
  return liste[zufallsInt(0, liste.length - 1, rng)];
}

/** Fisher-Yates-Mischen (liefert eine neue Liste, Original unverändert). */
export function mischen<T>(liste: T[], rng: Rng = RNG): T[] {
  const a = liste.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Namen möglichst gleichmäßig auf `anzahl` Teams verteilen. */
export function teams(namen: string[], anzahl: number, rng: Rng = RNG): string[][] {
  const rein = namen.map((n) => n.trim()).filter(Boolean);
  const n = Math.max(2, Math.min(rein.length || 2, Math.floor(anzahl) || 2));
  const gemischt = mischen(rein, rng);
  const out: string[][] = Array.from({ length: n }, () => []);
  gemischt.forEach((name, i) => out[i % n].push(name));
  return out;
}

/** Text in Zeilen/Kommas/Semikolons zu einer sauberen Liste zerlegen. */
export function zerlege(text: string): string[] {
  return text.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean);
}

const AMBIG = new Set(["0", "O", "o", "1", "l", "I", "5", "S", "8", "B"]);
/** Zufälliges Passwort. */
export function passwort(
  laenge: number,
  opts: { gross?: boolean; klein?: boolean; ziffern?: boolean; zeichen?: boolean; ohneAehnliche?: boolean },
  rng: Rng = RNG,
): string {
  const len = Math.max(4, Math.min(64, Math.floor(laenge) || 16));
  let pool =
    (opts.gross === false ? "" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ") +
    (opts.klein === false ? "" : "abcdefghijklmnopqrstuvwxyz") +
    (opts.ziffern === false ? "" : "0123456789") +
    (opts.zeichen ? "!@#$%&*?-_=+" : "");
  if (!pool) pool = "abcdefghijklmnopqrstuvwxyz";
  if (opts.ohneAehnliche) pool = [...pool].filter((c) => !AMBIG.has(c)).join("");
  let out = "";
  for (let i = 0; i < len; i++) out += pool[Math.floor(rng() * pool.length)];
  return out;
}

/** Grobe Passwort-Stärke (0–4) aus Länge und Zeichenklassen. */
export function passwortStaerke(pw: string): { stufe: number; label: string } {
  if (!pw) return { stufe: 0, label: "—" };
  let klassen = 0;
  if (/[a-z]/.test(pw)) klassen++;
  if (/[A-Z]/.test(pw)) klassen++;
  if (/[0-9]/.test(pw)) klassen++;
  if (/[^a-zA-Z0-9]/.test(pw)) klassen++;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (klassen >= 3) s++;
  if (pw.length >= 16 && klassen === 4) s++;
  const labels = ["sehr schwach", "schwach", "mittel", "stark", "sehr stark"];
  return { stufe: s, label: labels[s] };
}

/** Ja/Nein-Entscheider (mit optionalem „Vielleicht"). */
export function jaNein(mitVielleicht: boolean, rng: Rng = RNG): string {
  const opt = mitVielleicht ? ["Ja", "Nein", "Vielleicht"] : ["Ja", "Nein"];
  return opt[zufallsInt(0, opt.length - 1, rng)];
}
