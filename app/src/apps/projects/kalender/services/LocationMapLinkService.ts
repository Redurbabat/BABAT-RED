/**
 * Baut aus dem Freitext-Ort eines Termins (`ort`) einen klickbaren
 * OpenStreetMap-Such-Link. Rein deterministisch, keine API-Aufrufe.
 */
export function baueKartenLink(ort: string): string | null {
  const trimmed = ort?.trim();
  if (!trimmed) return null;
  return `https://www.openstreetmap.org/search?query=${encodeURIComponent(trimmed)}`;
}
