/* 🎴 KartenText — EIN Renderer für Karten-Inhalte (Recall + Karten-Deck):
 * 500er #196: Markdown light (**fett**, - Listen, Zeilenumbrüche) — Eingabe
 * wird zuerst HTML-escaped (kein XSS), dann minimal formatiert.
 * 500er #179: Cloze-Lücken — `{{Wort}}` in der Vorderseite wird verdeckt
 * ([ … ]) und beim Aufdecken farbig gezeigt. Bewusst klein gehalten. */

export function hatCloze(text: string): boolean {
  return /\{\{[^}]+\}\}/.test(text);
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function mdLight(s: string): string {
  return escapeHtml(s)
    .replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>")
    .split("\n")
    .map((z) => (/^\s*[-•]\s+/.test(z) ? "•&nbsp;" + z.replace(/^\s*[-•]\s+/, "") : z))
    .join("<br/>");
}

export function KartenText({ text, clozeVerdeckt }: { text: string; clozeVerdeckt?: boolean }) {
  let html = mdLight(text);
  html = html.replace(/\{\{([^}]+)\}\}/g, clozeVerdeckt
    ? '<span style="border-bottom:2px dashed currentColor;opacity:.55;padding:0 6px">[ … ]</span>'
    : '<span style="color:#3fb950;font-weight:700">$1</span>');
  /* ⚠️ Bewusst OHNE sanitizeHtml: die Eingabe ist oben ZUERST komplett
   * escapeHtml-escaped (kein Roh-HTML kommt durch) und das Markup hier ist
   * selbst erzeugt (b/br/span mit style für Cloze) — die enge Sanitizer-
   * Allowlist (keine Attribute) würde die Cloze-Färbung zerstören. */
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
