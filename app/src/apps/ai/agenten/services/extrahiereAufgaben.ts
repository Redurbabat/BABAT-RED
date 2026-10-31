/* Aufgaben aus einer KI-Antwort ziehen: Aufzählungs-/Nummern-/Checkbox-Zeilen
 * (- , * , •, 1. , - [ ]) → saubere To-Do-Texte. Rein deterministisch, max. 12. */
export function extrahiereAufgaben(text: string): string[] {
  const out: string[] = [];
  for (const zeile of text.split(/\r?\n/)) {
    const m = zeile.match(/^\s*(?:[-*•]|\d+[.)])\s+(.+)$/);
    if (!m) continue;
    const t = m[1]
      .replace(/^\[[ xX]?\]\s*/, "") // Checkbox-Marker
      .replace(/[*_`#]/g, "") // Markdown-Betonung
      .replace(/\s+/g, " ")
      .trim();
    if (t.length >= 3 && t.length <= 160) out.push(t);
    if (out.length >= 12) break;
  }
  return out;
}
