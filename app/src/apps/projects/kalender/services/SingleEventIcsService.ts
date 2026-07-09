import type { KalenderEvent } from "../../../../database/schema";
import { exportIcs } from "./IcsService";

/**
 * Exportiert EIN einzelnes Kalender-Event als vollständigen RFC5545-.ics-Text
 * (ein VCALENDAR mit genau einem VEVENT). Nutzt dieselbe Feld-Zuordnung/
 * Datumsformatierung wie der Monats-/Wochen-Export (exportIcs), nur mit
 * genau einem Event statt der ganzen Liste.
 */
export function baueEinzelEventIcs(event: KalenderEvent): string {
  return exportIcs([event]);
}
