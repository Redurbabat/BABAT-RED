import type { KalenderEvent } from "../../../../database/schema";

/** Erweiterte, mehrfeldige Filterkriterien für Kalender-Events (standalone, keine
 * Abhängigkeit zu KalenderService.filterEvents). */
export interface FilterKriterien {
  ort?: string;
  catIds?: string[];
  minDauerMin?: number;
  nurMitZeit?: boolean;
  nurGanztags?: boolean;
}

function zeitZuMin(zeit: string): number | null {
  if (!zeit) return null;
  const teile = zeit.split(":");
  if (teile.length < 2) return null;
  const h = Number(teile[0]);
  const m = Number(teile[1]);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function dauerMin(event: KalenderEvent): number {
  if (!event.time) return 0;
  if (!event.endTime) return 60;
  const start = zeitZuMin(event.time);
  const ende = zeitZuMin(event.endTime);
  if (start === null || ende === null) return 60;
  const diff = ende - start;
  return diff > 0 ? diff : 60;
}

/** Wendet alle gesetzten Kriterien kombiniert (UND-Logik) auf die Events an. */
export function wendeFilterAn(
  events: KalenderEvent[],
  kriterien: FilterKriterien
): KalenderEvent[] {
  return events.filter((event) => {
    if (kriterien.ort !== undefined) {
      const nadel = kriterien.ort.toLowerCase();
      if (!(event.ort ?? "").toLowerCase().includes(nadel)) return false;
    }

    if (kriterien.catIds !== undefined) {
      if (!kriterien.catIds.includes(event.catId)) return false;
    }

    if (kriterien.minDauerMin !== undefined) {
      if (dauerMin(event) < kriterien.minDauerMin) return false;
    }

    if (kriterien.nurMitZeit) {
      if (!event.time) return false;
    }

    if (kriterien.nurGanztags) {
      if (event.time) return false;
    }

    return true;
  });
}
