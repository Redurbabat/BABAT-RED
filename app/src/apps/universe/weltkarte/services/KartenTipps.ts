/* ============================================================
 * 💡 Welt-karte — Bedien-Tipps (rotieren täglich). Reine Daten/Funktion,
 * keine Tatsachenbehauptungen — nur Hinweise zur Nutzung der Karte.
 * ============================================================ */

export const KARTEN_TIPPS: string[] = [
  "Ziehen dreht den Globus, Mausrad oder Pinch zoomt.",
  "Tippe die Taste / und der Cursor springt direkt ins Ort-Suchfeld.",
  "🚶 Spaziermodus setzt dich auf den Boden — mit WASD bewegen.",
  "⏳ Zeitreise blendet historische Ebenen ein (Mederreich, Fürstentümer, Mahabad …).",
  "🕑 Tageszeit stellt Licht und Schatten — probiere die Nacht-Einstellung.",
  "🌦 Live-Wetter braucht Internet; der Globus selbst läuft offline.",
  "★ Speichere Lieblingsorte als Lesezeichen für den Schnellsprung.",
  "🎬 Die geführte Tour zeigt wichtige Stätten nacheinander.",
  "📏 Mit dem Messen-Werkzeug bestimmst du die Entfernung zwischen zwei Punkten.",
  "🎥 Die 3.-Person-Ansicht wechselt die Kameraperspektive.",
  "Ebenen (Sprachen, Handelsrouten, Stätten …) lassen sich einzeln zuschalten.",
  "🌙 Nachtmodus dimmt den Globus — angenehm fürs Auge am Abend.",
];

/** Tipp des Tages — deterministisch über einen Tagesindex (reine Funktion). */
export function tippDesTages(tagIndex: number): string {
  const i = ((tagIndex % KARTEN_TIPPS.length) + KARTEN_TIPPS.length) % KARTEN_TIPPS.length;
  return KARTEN_TIPPS[i];
}
