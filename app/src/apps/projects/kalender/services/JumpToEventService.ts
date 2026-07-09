import type { KalenderEvent } from "../../../../database/schema";

/**
 * RED Kalender — Sprung-Suche (Jump-to-Event).
 * Einfache, immer verfügbare Titel-Teilstring-Suche, getrennt von der SmartSearchBar
 * (die reiche Query-Syntax über die gesamte Agenda unterstützt). Hier: Titel eintippen,
 * direkte Treffer bekommen, hinspringen — von überall nutzbar.
 *
 * Rein/deterministisch: keine Seiteneffekte, kein Zugriff auf Store/DOM.
 */
export function sucheEventsNachTitel(
  events: KalenderEvent[],
  suchtext: string,
  max = 5
): KalenderEvent[] {
  const text = suchtext.trim();
  if (text.length < 2) return [];

  const nadel = text.toLowerCase();
  return events
    .filter((event) => event.title.toLowerCase().includes(nadel))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, max);
}
