import type { KalenderEvent } from "../../../../database/schema";

export interface SerienEintrag {
  event: KalenderEvent;
  rhythmusLabel: string;
}

const RHYTHMUS_LABELS: Record<KalenderEvent["recur"], string> = {
  none: "Einmalig",
  daily: "Täglich",
  weekly: "Wöchentlich",
  monthly: "Monatlich",
  yearly: "Jährlich",
};

/**
 * Liefert alle Basis-Termine (nicht die entfalteten Vorkommen), die eine
 * Wiederholung haben — sortiert nach Startdatum. Rein/deterministisch:
 * arbeitet nur mit den übergebenen Daten, kein Date.now().
 */
export function listeWiederholungsserien(alleEvents: KalenderEvent[]): SerienEintrag[] {
  return alleEvents
    .filter((event) => event.recur !== "none")
    .map((event) => ({ event, rhythmusLabel: RHYTHMUS_LABELS[event.recur] }))
    .sort((a, b) => a.event.date.localeCompare(b.event.date));
}
