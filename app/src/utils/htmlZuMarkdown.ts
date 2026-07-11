import TurndownService from "turndown";

/* Scout S-066: HTML→Markdown-Brücke (turndown, MIT). EINE Quelle für alle
 * Einfüge-/Import-Pfade — Webseiten-Kopien landen als sauberes Markdown in
 * Notizen statt als Tag-Suppe oder plattem Text ohne Struktur. */

let td: TurndownService | null = null;

export function htmlZuMarkdown(html: string): string {
  if (!td) {
    td = new TurndownService({
      headingStyle: "atx",
      bulletListMarker: "-",
      codeBlockStyle: "fenced",
      emDelimiter: "*",
    });
  }
  // turndown rückt Listenpunkte mit 3 Leerzeichen ein — der eigene
  // Markdown-Renderer (und Obsidian) erwarten das übliche "- ".
  return td.turndown(html).replace(/^(\s*)- {2,}/gm, "$1- ").trim();
}

/** Nur echte Struktur lohnt die Konvertierung — bei einfachem Text bleibt
 *  das normale Einfügen unangetastet. */
export function siehtNachHtmlAus(html: string): boolean {
  return /<(h[1-6]|p|li|ul|ol|table|blockquote|pre|a|strong|em|b|i)[\s>/]/i.test(html);
}
