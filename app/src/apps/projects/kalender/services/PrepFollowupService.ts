import type { KalenderEvent } from "../../../../database/schema";

// Deterministic keyword heuristic — NOT AI. Fixed generic buffer suggestions,
// not computed from real meeting content.
export interface VorNachbereitung {
  ereignis: KalenderEvent;
  vorbereitungMin: number;
  nachbereitungMin: number;
}

const MEETING_KEYWORDS = [
  "meeting",
  "besprechung",
  "call",
  "termin",
  "gespräch",
  "interview",
  "präsentation",
];

function istMeetingArtig(title: string): boolean {
  const lower = title.toLowerCase();
  return MEETING_KEYWORDS.some((kw) => lower.includes(kw));
}

/**
 * Schlägt für meeting-artige Termine an einem bestimmten Tag feste
 * Vor-/Nachbereitungspuffer vor (10 Min. vorher, 15 Min. nachher).
 * Reine Stichwort-Heuristik, keine echte Inhaltsanalyse.
 */
export function schlageVorNachbereitungVor(
  events: KalenderEvent[],
  dateIso: string
): VorNachbereitung[] {
  return events
    .filter((e) => e.date === dateIso && !!e.time && istMeetingArtig(e.title))
    .map((e) => ({
      ereignis: e,
      vorbereitungMin: 10,
      nachbereitungMin: 15,
    }));
}
