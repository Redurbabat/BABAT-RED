import type { KalenderEvent } from "../../../../database/schema";

/** Vorschlag für die freieste Stunde-des-Tages (0-23) im betrachteten Zeitraum. */
export interface StundenVorschlag {
  stunde: number;
  anzahlBelegungen: number;
}

const WACH_START_STUNDE = 7;
const WACH_END_STUNDE = 21; // inklusive

function parseStunde(time: string): number | null {
  if (!time) return null;
  const teile = time.split(":");
  if (teile.length < 2) return null;
  const h = Number(teile[0]);
  if (!Number.isFinite(h) || h < 0 || h > 23) return null;
  return h;
}

/**
 * Findet die Stunde-des-Tages (im wachen Bereich 7-21 Uhr), die in den letzten
 * Tagen historisch am wenigsten mit Terminen belegt war. Rein deterministisch/
 * pure — keine Seiteneffekte, kein Zugriff auf Uhrzeit/Zufall.
 */
export function findeFreiesteStunde(
  events: KalenderEvent[],
  vonDatum: string,
  bisDatum: string
): StundenVorschlag | null {
  const belegung: Record<number, number> = {};
  let hatDaten = false;

  events.forEach((e) => {
    if (!e.date || e.date < vonDatum || e.date > bisDatum) return;
    const stunde = parseStunde(e.time);
    if (stunde === null) return;
    hatDaten = true;
    belegung[stunde] = (belegung[stunde] ?? 0) + 1;
  });

  if (!hatDaten) return null;

  let beste: StundenVorschlag | null = null;
  for (let stunde = WACH_START_STUNDE; stunde <= WACH_END_STUNDE; stunde++) {
    const anzahl = belegung[stunde] ?? 0;
    if (!beste || anzahl < beste.anzahlBelegungen) {
      beste = { stunde, anzahlBelegungen: anzahl };
    }
  }

  return beste;
}
