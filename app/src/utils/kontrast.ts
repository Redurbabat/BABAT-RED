/* ============================================================
 * 🎨 Lesbare Tinte auf einer Fläche
 *
 * Viele Module tragen eine eigene Akzentfarbe und schreiben dann
 * fest „#fff" darauf. Bei dunklen Akzenten geht das gut, bei hellen
 * nicht: Weiss auf #7686a2 ergibt gemessene 3,68 : 1 — unter WCAG AA.
 *
 * `tinteAuf()` entscheidet nach der tatsächlichen Helligkeit, nicht
 * nach Gefühl. Reine Funktion, damit sie testbar bleibt.
 * ============================================================ */

const HELL = "#ffffff";
const DUNKEL = "#101012";

function kanal(wert: number): number {
  const v = wert / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

/** Relative Leuchtdichte nach WCAG 2.1. */
export function leuchtdichte(rot: number, gruen: number, blau: number): number {
  return 0.2126 * kanal(rot) + 0.7152 * kanal(gruen) + 0.0722 * kanal(blau);
}

/** Kontrastverhältnis zweier Leuchtdichten (1 … 21). */
export function verhaeltnis(a: number, b: number): number {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Zerlegt `#rgb`, `#rrggbb` oder `rgb(r, g, b)`. `null`, wenn unlesbar. */
export function zuRgb(farbe: string): [number, number, number] | null {
  const wert = farbe.trim();
  const kurz = /^#([\da-f])([\da-f])([\da-f])$/i.exec(wert);
  if (kurz) return [parseInt(kurz[1]! + kurz[1]!, 16), parseInt(kurz[2]! + kurz[2]!, 16), parseInt(kurz[3]! + kurz[3]!, 16)];
  const lang = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})/i.exec(wert);
  if (lang) return [parseInt(lang[1]!, 16), parseInt(lang[2]!, 16), parseInt(lang[3]!, 16)];
  const funktional = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(wert);
  if (funktional) return [Number(funktional[1]), Number(funktional[2]), Number(funktional[3])];
  return null;
}

/**
 * Die Schriftfarbe, die auf dieser Fläche lesbar ist — Weiss oder fast Schwarz,
 * je nachdem, welche den grösseren Abstand hat. Unlesbare Eingaben ergeben
 * Weiss: das ist der Wert, der vorher überall fest verdrahtet war.
 */
export function tinteAuf(flaeche: string): string {
  const rgb = zuRgb(flaeche);
  if (!rgb) return HELL;
  const grund = leuchtdichte(rgb[0], rgb[1], rgb[2]);
  const hell = verhaeltnis(leuchtdichte(255, 255, 255), grund);
  const dunkel = verhaeltnis(leuchtdichte(16, 16, 18), grund);
  return dunkel > hell ? DUNKEL : HELL;
}
