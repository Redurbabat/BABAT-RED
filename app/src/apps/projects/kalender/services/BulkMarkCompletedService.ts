import type { DB, KalenderEvent } from "../../../../database/schema";

/** Zählt, wie viele der (vom Aufrufer bereits auf "vergangen" gefilterten) Events noch keinen Status haben. */
export function zaehleUnmarkierteVergangeneEvents(pastEvents: KalenderEvent[]): number {
  return pastEvents.filter((e) => e.status === undefined).length;
}

/** Markiert alle unmarkierten vergangenen Events als "erledigt". */
export function markiereAlleAlsErledigt(pastEvents: KalenderEvent[]) {
  return (db: DB) => {
    const ids = new Set(pastEvents.filter((e) => e.status === undefined).map((e) => e.id));
    if (ids.size === 0) return;
    db.kalender.forEach((e) => {
      if (ids.has(e.id)) e.status = "erledigt";
    });
  };
}
