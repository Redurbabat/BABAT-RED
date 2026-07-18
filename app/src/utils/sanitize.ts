import DOMPurify from "dompurify";

/* ============================================================
 * EINE Sanitize-Quelle für die ganze App (Scout TOP 5 #1).
 * Jedes dangerouslySetInnerHTML MUSS hier durch — nie direkt.
 * Bewusst enge Allowlist: nur Inline-Auszeichnung, keine Attribute
 * (kein href/src/style/on*) — Inhalte fließen inzwischen auch aus
 * KI-Antworten, Crawlern und Importen in diese Pfade.
 * ============================================================ */

const ERLAUBTE_TAGS = ["b", "strong", "i", "em", "u", "br", "span", "code", "mark", "small", "sub", "sup"];

export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS: ERLAUBTE_TAGS, ALLOWED_ATTR: [] });
}
