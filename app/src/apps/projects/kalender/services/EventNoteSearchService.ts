import type { KalenderEvent } from "../../../../database/schema";

/**
 * RED Kalender — Notiz-Inhalts-Suche.
 * Anders als JumpToEventService (sucht im Titel): durchsucht das `note`-Feld der
 * Termine. Notiztexte sind länger/verrauschter als Titel, daher etwas höhere
 * Mindestlänge (3 statt 2 Zeichen), um Zufallstreffer zu vermeiden.
 *
 * Rein/deterministisch: keine Seiteneffekte, kein Zugriff auf Store/DOM.
 */
export function sucheEventsNachNotizInhalt(
  events: KalenderEvent[],
  suchtext: string,
  max = 5
): KalenderEvent[] {
  const text = suchtext.trim();
  if (text.length < 3) return [];

  const nadel = text.toLowerCase();
  return events
    .filter((event) => event.note && event.note.trim().length > 0)
    .filter((event) => event.note.toLowerCase().includes(nadel))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, max);
}
