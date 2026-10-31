/* ✍️ Text-Helfer — EINE Quelle für String-Vergleiche (LX-021). */

/** Levenshtein-Editierdistanz (iterativ, 2 Zeilen Speicher). */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let vorher = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    const zeile = [i + 1];
    for (let j = 0; j < b.length; j++) {
      zeile.push(Math.min(
        vorher[j + 1] + 1,                      // löschen
        zeile[j] + 1,                           // einfügen
        vorher[j] + (a[i] === b[j] ? 0 : 1),    // ersetzen
      ));
    }
    vorher = zeile;
  }
  return vorher[b.length];
}

/** Normalisierung für Antwort-Vergleiche: trim, klein, Mehrfach-Leerzeichen. */
export function normAntwort(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Preserve complete emoji/graphemes without materialising an untrusted suffix. */
export function ersteGrapheme(text: string, anzahl: number): string {
  if (!Number.isFinite(anzahl) || anzahl < 1) return "";
  let result = "", count = 0;
  for (const part of new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)) {
    result += part.segment;
    if (++count >= Math.floor(anzahl)) break;
  }
  return result;
}

/** Regex-Sonderzeichen escapen — Pflicht, bevor Nutzertext in `new RegExp()` wandert. */
export function regexEscape(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
