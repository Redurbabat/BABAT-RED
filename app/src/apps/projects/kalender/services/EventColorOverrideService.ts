// RED Kalender — Pro-Event Farb-Override (additiv, rein prop-getrieben)
//
// HINWEIS: `KalenderEvent` (app/src/database/schema.ts) hat aktuell KEIN
// eigenes Farbfeld — Events beziehen ihre Farbe über `catId` aus der
// Kategorie. Dieser Service nimmt/liefert die Override-Farbe darum bewusst
// als expliziten String-Parameter (nicht `(event as any).farbe`), damit er
// unabhängig davon funktioniert, ob/wie ein optionales Feld wie
// `farbe?: string` später an KalenderEvent ergänzt wird. Wer diesen Service
// verdrahtet, muss den Override-Wert selbst irgendwo speichern (z. B. genau
// in einem neuen optionalen `KalenderEvent.farbe`-Feld).

/** 12 gut unterscheidbare, farbenblind-freundliche Akzentfarben zur freien Wahl. */
export const FARB_PALETTE: string[] = [
  "#2563eb", // Blau
  "#0d9488", // Teal
  "#16a34a", // Grün
  "#65a30d", // Oliv
  "#ca8a04", // Ocker/Gelb
  "#ea580c", // Orange
  "#dc2626", // Rot
  "#db2777", // Pink
  "#9333ea", // Violett
  "#4f46e5", // Indigo
  "#0891b2", // Cyan
  "#57534e", // Steingrau
];

/** Neutraler Fallback, falls weder Override noch Kategorie-Farbe vorliegen. */
export const FARBE_FALLBACK = "#9ca3af";

/**
 * Ermittelt die tatsächlich anzuzeigende Event-Farbe.
 * Priorität: manueller Override > Kategorie-Farbe > neutraler Fallback.
 */
export function effektiveFarbe(
  kategorieFarbe: string | undefined,
  override: string | undefined
): string {
  if (override && override.trim() !== "") return override;
  if (kategorieFarbe && kategorieFarbe.trim() !== "") return kategorieFarbe;
  return FARBE_FALLBACK;
}
