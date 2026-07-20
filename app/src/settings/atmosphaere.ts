/* ============================================================
 * 🌌 RED Atmosphären (Nutzer-Auftrag 2026-07-18) — stimmungsvolle
 * Hintergrund-Welten im Stil der dyslove-Referenzen: weiche, satte
 * Farbfelder (Blüten, Trauben, Kosmos …) HINTER den Glas-Karten.
 *
 * Ehrlich generiert statt fotografiert: mehrschichtige Verläufe +
 * Körnung + Tiefen-Blobs (CSS, kein Bild-Download, keine Lizenzfrage).
 * Eigene FOTOS gehen weiter über „Eigene Hintergründe" (spaceMedia).
 * Auswahl geräte-lokal (localStorage), Standard = klassisches Graphit.
 * ============================================================ */

export type AtmosphaereId =
  | "bereiche"
  | "graphit" | "orchid" | "wine" | "matador" | "cosmic"
  | "wald" | "ozean" | "gold";

export interface Atmosphaere {
  id: AtmosphaereId;
  name: string;
  emoji: string;
  sub: string;
  /** Vorschau-Verlauf für den Auswahl-Chip in den Einstellungen. */
  vorschau: string;
}

export const ATMOSPHAEREN: Atmosphaere[] = [
  // 🎭 Nutzer-Auftrag 2026-07-20: jeder Bereich fühlt sich wie eine eigene App an —
  // eigene Farbwelt, eigener Hintergrund, eigene Stimmung (Standard).
  { id: "bereiche", name: "Je Bereich", emoji: "🎭", sub: "Jeder Bereich seine eigene Welt (Standard)", vorschau: "linear-gradient(135deg,#62b6cb,#8b79c9,#c9a76a,#6fa999)" },
  { id: "graphit", name: "Graphit", emoji: "⬛", sub: "Klassisch ruhig — eine Welt für alles", vorschau: "linear-gradient(135deg,#0b0c0c,#141616)" },
  { id: "orchid", name: "Orchid", emoji: "🌸", sub: "Rosa Blütenfeld", vorschau: "linear-gradient(135deg,#2a1622,#a55d86,#e5bddf)" },
  { id: "wine", name: "Wine Ash", emoji: "🍇", sub: "Dunkle Trauben", vorschau: "linear-gradient(135deg,#171114,#4a3340,#7b4a5a)" },
  { id: "matador", name: "Matador", emoji: "🔴", sub: "Sattes Rot", vorschau: "linear-gradient(135deg,#2a0908,#8c1614,#e12826)" },
  { id: "cosmic", name: "Cosmic", emoji: "🌌", sub: "Sternenfeld & Nebel", vorschau: "linear-gradient(135deg,#0a0a14,#23212c,#3a3350)" },
  { id: "wald", name: "Wald", emoji: "🌿", sub: "Tiefes Grün", vorschau: "linear-gradient(135deg,#0d1410,#23402c,#5c8a52)" },
  { id: "ozean", name: "Ozean", emoji: "🌊", sub: "Nachtblau", vorschau: "linear-gradient(135deg,#0a1018,#1c3350,#3d6a8a)" },
  { id: "gold", name: "Wolfram", emoji: "✨", sub: "Graphit mit Gold-Glut", vorschau: "linear-gradient(135deg,#0b0c0c,#2a2318,#c9a76a)" },
];

const KEY = "redOs.atmosphaere";
export const ATMO_EVENT = "red-atmosphaere";

export function leseAtmosphaere(): AtmosphaereId {
  try {
    const v = localStorage.getItem(KEY) as AtmosphaereId | null;
    return v && ATMOSPHAEREN.some((a) => a.id === v) ? v : "bereiche";
  } catch {
    return "bereiche";
  }
}

export function setzeAtmosphaere(id: AtmosphaereId): void {
  try { localStorage.setItem(KEY, id); } catch { /* Vorschau klappt trotzdem */ }
  if (typeof window !== "undefined") window.dispatchEvent(new Event(ATMO_EVENT));
}
