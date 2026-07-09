import type { KalenderEvent } from "../../../../database/schema";

/**
 * Record für den historisch belebtesten Monat-des-Jahres (Jan–Dez), über
 * ALLE Jahre hinweg zusammengezählt. Unterscheidet sich vom "belebtesten
 * einzelnen Tag": hier wird nach Monatsnummer (1–12) gebucketet, nicht nach
 * einem konkreten Kalenderdatum.
 */
export interface BusiesterMonatRekord {
  monat: number;
  monatsName: string;
  anzahl: number;
}

const MONATS_NAMEN = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

/**
 * Gruppiert alle übergebenen Termine nach Monat (1-12, jahresübergreifend)
 * und liefert den Monat mit der höchsten Gesamtanzahl über alle Jahre.
 * Bei Gleichstand gewinnt die kleinere Monatsnummer. Reine Ableitung, kein
 * Speicherzugriff.
 */
export function findeBusiestenMonatEver(
  events: KalenderEvent[]
): BusiesterMonatRekord | null {
  if (!events || events.length === 0) return null;

  const zaehlerJeMonat = new Array(13).fill(0); // Index 0 ungenutzt, 1-12 = Monate

  for (const event of events) {
    if (!event || typeof event.date !== "string") continue;
    const teile = event.date.split("-");
    if (teile.length < 2) continue;
    const monat = Number.parseInt(teile[1], 10);
    if (!Number.isFinite(monat) || monat < 1 || monat > 12) continue;
    zaehlerJeMonat[monat] += 1;
  }

  let bestMonat = -1;
  let bestAnzahl = 0;
  for (let monat = 1; monat <= 12; monat++) {
    if (zaehlerJeMonat[monat] > bestAnzahl) {
      bestAnzahl = zaehlerJeMonat[monat];
      bestMonat = monat;
    }
  }

  if (bestMonat === -1) return null;

  return {
    monat: bestMonat,
    monatsName: MONATS_NAMEN[bestMonat - 1],
    anzahl: bestAnzahl,
  };
}
