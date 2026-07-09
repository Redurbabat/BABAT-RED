/**
 * Emoji-Icon-Vorschläge für Kalender-KATEGORIEN (nicht zu verwechseln mit der
 * Event-Farbe, siehe EventColorOverrideService/EventColorPicker). Rein additiv:
 * geht davon aus, dass `Kategorie` künftig ein optionales Feld `icon?: string`
 * bekommt (schema.ts wird NICHT von hier aus verändert).
 */
export const KATEGORIE_ICON_VORSCHLAEGE: string[] = [
  "💼",
  "🏠",
  "🎉",
  "🏃",
  "🩺",
  "📚",
  "🍽️",
  "✈️",
  "💰",
  "🎨",
  "🎵",
  "🧘",
  "🛠️",
  "👨‍👩‍👧",
  "🐾",
  "⚽",
];

/** Neutrales Fallback-Icon, wenn eine Kategorie kein eigenes Icon gesetzt hat. */
const FALLBACK_ICON = "📌";

/**
 * Liefert das anzuzeigende Icon für eine Kategorie: das gesetzte Icon,
 * oder ein neutrales Fallback-Icon, falls keins hinterlegt ist.
 */
export function effektivesIcon(icon: string | undefined): string {
  return icon ?? FALLBACK_ICON;
}
