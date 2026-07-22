/* ============================================================
 * 🎨 RED Farben — Farb-Werkzeuge (tools-Domäne).
 * Reine, testbare Funktionen: HEX/RGB/HSL, WCAG-Kontrast,
 * aufhellen/abdunkeln, Paletten. Kein Speicher.
 * ============================================================ */

export interface RGB { r: number; g: number; b: number; }
export interface HSL { h: number; s: number; l: number; }

const klemm = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** "#rgb"/"#rrggbb" (mit/ohne #) → RGB oder null. */
export function parseHex(hex: string): RGB | null {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(h)) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

/** RGB → "#rrggbb" (kleingeschrieben). */
export function rgbZuHex({ r, g, b }: RGB): string {
  const zwei = (n: number) => klemm(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${zwei(r)}${zwei(g)}${zwei(b)}`;
}

/** RGB → HSL (h 0–360, s/l 0–100). */
export function rgbZuHsl({ r, g, b }: RGB): HSL {
  const rr = r / 255, gg = g / 255, bb = b / 255;
  const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rr) h = ((gg - bb) / d) % 6;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

/** HSL → RGB. */
export function hslZuRgb({ h, s, l }: HSL): RGB {
  const ss = klemm(s, 0, 100) / 100, ll = klemm(l, 0, 100) / 100;
  const hh = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * ll - 1)) * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ll - c / 2;
  let r = 0, g = 0, b = 0;
  if (hh < 60) [r, g, b] = [c, x, 0];
  else if (hh < 120) [r, g, b] = [x, c, 0];
  else if (hh < 180) [r, g, b] = [0, c, x];
  else if (hh < 240) [r, g, b] = [0, x, c];
  else if (hh < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}

/** Relative Leuchtdichte (WCAG). */
function leuchtdichte({ r, g, b }: RGB): number {
  const f = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

/** WCAG-Kontrastverhältnis zweier Farben (1..21). */
export function kontrast(hex1: string, hex2: string): number | null {
  const a = parseHex(hex1), b = parseHex(hex2);
  if (!a || !b) return null;
  const l1 = leuchtdichte(a), l2 = leuchtdichte(b);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Math.round(ratio * 100) / 100;
}

/** WCAG-Bewertung (AA/AAA für normalen und grossen Text). */
export function kontrastBewertung(ratio: number): { normalAA: boolean; normalAAA: boolean; grossAA: boolean; grossAAA: boolean } {
  return { normalAA: ratio >= 4.5, normalAAA: ratio >= 7, grossAA: ratio >= 3, grossAAA: ratio >= 4.5 };
}

/** Farbe aufhellen (Prozentpunkte auf L). */
export function aufhellen(hex: string, prozent: number): string | null {
  const rgb = parseHex(hex); if (!rgb) return null;
  const hsl = rgbZuHsl(rgb);
  return rgbZuHex(hslZuRgb({ ...hsl, l: klemm(hsl.l + prozent, 0, 100) }));
}
/** Farbe abdunkeln (Prozentpunkte auf L). */
export function abdunkeln(hex: string, prozent: number): string | null {
  return aufhellen(hex, -prozent);
}

/** Komplementärfarbe (Farbton +180°). */
export function komplement(hex: string): string | null {
  const rgb = parseHex(hex); if (!rgb) return null;
  const hsl = rgbZuHsl(rgb);
  return rgbZuHex(hslZuRgb({ ...hsl, h: (hsl.h + 180) % 360 }));
}

export type PalettenArt = "komplementaer" | "analog" | "triade" | "monochrom";
/** Harmonische Palette (inkl. Ausgangsfarbe). */
export function palette(hex: string, art: PalettenArt): string[] | null {
  const rgb = parseHex(hex); if (!rgb) return null;
  const hsl = rgbZuHsl(rgb);
  const mk = (dh: number, dl = 0) => rgbZuHex(hslZuRgb({ h: (hsl.h + dh + 360) % 360, s: hsl.s, l: klemm(hsl.l + dl, 0, 100) }));
  if (art === "komplementaer") return [mk(0), mk(180)];
  if (art === "analog") return [mk(-30), mk(0), mk(30)];
  if (art === "triade") return [mk(0), mk(120), mk(240)];
  return [mk(0, -30), mk(0, -15), mk(0), mk(0, 15), mk(0, 30)]; // monochrom
}

/** Zufällige Farbe. */
export function zufallsFarbe(rng: () => number = Math.random): string {
  return rgbZuHex({ r: Math.floor(rng() * 256), g: Math.floor(rng() * 256), b: Math.floor(rng() * 256) });
}
