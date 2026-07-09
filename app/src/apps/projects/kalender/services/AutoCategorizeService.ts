import type { Kategorie } from "../../../../database/schema";

/** Gruppe -> Schlüsselwörter, die im (lowercase) Titel gesucht werden. */
const KEYWORD_GROUPS: Record<string, string[]> = {
  Gesundheit: ["arzt", "zahnarzt", "termin beim arzt", "medikament", "therapie", "impfung"],
  Arbeit: ["meeting", "besprechung", "call", "projekt", "deadline", "abgabe"],
  Sport: ["sport", "training", "fitness", "lauf", "yoga", "schwimmen"],
  Familie: ["familie", "kinder", "geburtstag", "besuch"],
  Reise: ["reise", "flug", "urlaub", "hotel", "zug"],
};

/** Gruppe -> Hinweiswörter, nach denen im Kategorie-Namen gesucht wird. */
const CATEGORY_HINTS: Record<string, string[]> = {
  Gesundheit: ["gesund", "arzt", "health"],
  Arbeit: ["arbeit", "job", "work", "beruf"],
  Sport: ["sport", "fitness"],
  Familie: ["familie", "kinder", "family"],
  Reise: ["reise", "urlaub", "travel"],
};

/**
 * Rein deterministische Heuristik (kein KI-Aufruf): schlägt anhand von
 * Schlüsselwörtern im Titel eine passende Kategorie-ID vor, sofern eine
 * fitting benannte Kategorie vorhanden ist. Gibt null zurück, wenn kein
 * Schlüsselwort passt oder keine passende Kategorie existiert.
 */
export function suggestCategory(
  titel: string,
  kategorien: Pick<Kategorie, "id" | "name">[]
): string | null {
  const t = (titel || "").toLowerCase();
  if (!t) return null;

  for (const gruppe of Object.keys(KEYWORD_GROUPS)) {
    const keywords = KEYWORD_GROUPS[gruppe];
    const trifftZu = keywords.some((kw) => t.includes(kw));
    if (!trifftZu) continue;

    const hints = CATEGORY_HINTS[gruppe] || [];
    const match = kategorien.find((k) => {
      const name = (k.name || "").toLowerCase();
      return hints.some((h) => name.includes(h));
    });
    if (match) return match.id;
  }

  return null;
}
