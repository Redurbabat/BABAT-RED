/* ============================================================
 * 🔤 RED Text-Werkzeuge — Text-Hilfsfunktionen (tools-Domäne).
 * Reine, testbare Funktionen (kein Speicher). Alltag: zählen,
 * Groß/Klein, sortieren, Duplikate, ersetzen, Slug, Häufigkeit.
 * ============================================================ */

export interface TextStatistik {
  zeichen: number;
  zeichenOhneLeer: number;
  woerter: number;
  zeilen: number;
  saetze: number;
  lesezeitMin: number;
}

/** Grundzählung eines Textes (Lesezeit bei ~200 Wörtern/Min). */
export function statistik(text: string): TextStatistik {
  const woerter = (text.trim().match(/\S+/g) ?? []).length;
  const saetze = (text.match(/[.!?]+(\s|$)/g) ?? []).length;
  return {
    zeichen: text.length,
    zeichenOhneLeer: text.replace(/\s/g, "").length,
    woerter,
    zeilen: text === "" ? 0 : text.split(/\n/).length,
    saetze,
    lesezeitMin: Math.max(0, Math.ceil(woerter / 200)),
  };
}

/** Erster Buchstabe jedes Wortes gross. */
export function titelSchreibung(text: string): string {
  return text.toLowerCase().replace(/(^|\s|[-–—/(])(\p{L})/gu, (_, pre: string, ch: string) => pre + ch.toUpperCase());
}
/** Nur Satzanfänge gross (nach . ! ? und am Anfang). */
export function satzSchreibung(text: string): string {
  const lower = text.toLowerCase();
  return lower.replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, pre: string, ch: string) => pre + ch.toUpperCase());
}

export type SortModus = "az" | "za" | "laenge" | "laengeAb" | "zufaellig";
/** Zeilen sortieren (leere Zeilen bleiben entfernt). */
export function sortiereZeilen(text: string, modus: SortModus, rng: () => number = Math.random): string {
  const zeilen = text.split(/\n/).filter((z) => z.trim() !== "");
  const cmp = (a: string, b: string) => a.localeCompare(b, "de");
  if (modus === "az") zeilen.sort(cmp);
  else if (modus === "za") zeilen.sort((a, b) => cmp(b, a));
  else if (modus === "laenge") zeilen.sort((a, b) => a.length - b.length);
  else if (modus === "laengeAb") zeilen.sort((a, b) => b.length - a.length);
  else if (modus === "zufaellig") {
    for (let i = zeilen.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [zeilen[i], zeilen[j]] = [zeilen[j], zeilen[i]]; }
  }
  return zeilen.join("\n");
}

/** Doppelte Zeilen entfernen (Reihenfolge bleibt, erste gewinnt). */
export function entferneDuplikate(text: string, ignoriereGross = true): string {
  const gesehen = new Set<string>();
  return text.split(/\n/).filter((z) => {
    const key = ignoriereGross ? z.trim().toLowerCase() : z.trim();
    if (gesehen.has(key)) return false;
    gesehen.add(key);
    return true;
  }).join("\n");
}

/** Zeilenreihenfolge umkehren. */
export function kehreZeilen(text: string): string {
  return text.split(/\n/).reverse().join("\n");
}
/** Gesamten Text zeichenweise umkehren. */
export function kehreText(text: string): string {
  return [...text].reverse().join("");
}

/** Leerzeichen aufräumen: Zeilenenden trimmen, Mehrfach-Leerzeichen → eins, Leerzeilen weg. */
export function raeumeLeerzeichen(text: string): string {
  return text
    .split(/\n/)
    .map((z) => z.replace(/[ \t]+/g, " ").trim())
    .filter((z) => z !== "")
    .join("\n");
}

/** Suchen & Ersetzen (optional Gross/Klein ignorieren) mit Trefferzahl. */
export function ersetze(text: string, suche: string, ersatz: string, ignoriereGross = false): { text: string; treffer: number } {
  if (!suche) return { text, treffer: 0 };
  const escaped = suche.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(escaped, ignoriereGross ? "gi" : "g");
  const treffer = (text.match(re) ?? []).length;
  return { text: text.replace(re, ersatz), treffer };
}

/** URL-/Datei-freundlicher Slug. */
export function slug(text: string): string {
  const map: Record<string, string> = { ä: "ae", ö: "oe", ü: "ue", ß: "ss", à: "a", á: "a", â: "a", é: "e", è: "e", ê: "e", î: "i", ô: "o", û: "u", ç: "c", ş: "s" };
  return text.toLowerCase()
    .replace(/[äöüßàáâéèêîôûçş]/g, (c) => map[c] ?? c)
    .normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Wort-Häufigkeit (Top N), einfache Wort-Zerlegung. */
export function wortHaeufigkeit(text: string, top = 10): { wort: string; anzahl: number }[] {
  const map = new Map<string, number>();
  for (const w of text.toLowerCase().match(/\p{L}+/gu) ?? []) {
    map.set(w, (map.get(w) ?? 0) + 1);
  }
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de"))
    .slice(0, top)
    .map(([wort, anzahl]) => ({ wort, anzahl }));
}
