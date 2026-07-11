import type { KalenderEvent } from "../../../../database/schema";

/**
 * Findet das älteste (früheste) Event über die gesamte Kalender-Historie —
 * ein kleiner nostalgischer Fakt ("erster Termin überhaupt").
 * Vergleicht die rohen `date`-Strings ("YYYY-MM-DD") lexikographisch, das
 * funktioniert für dieses Format identisch zur chronologischen Sortierung.
 * Bei Gleichstand gewinnt das zuerst im Array gefundene Event.
 * Rein/deterministisch — kein Speicherzugriff.
 */
export function findeErstesEvent(alleEvents: KalenderEvent[]): KalenderEvent | null {
  if (alleEvents.length === 0) return null;

  let erstes = alleEvents[0];
  for (let i = 1; i < alleEvents.length; i++) {
    const event = alleEvents[i];
    if (event.date < erstes.date) {
      erstes = event;
    }
  }
  return erstes;
}
