import type { KalenderEvent } from "../../../../database/schema";

/** Ampel-Status für die Auslastung eines Tages. */
export type AuslastungsAmpel = "gruen" | "gelb" | "rot";

function parseMinuten(hhmm: string): number | null {
  if (!hhmm) return null;
  const teile = hhmm.split(":");
  if (teile.length !== 2) return null;
  const h = Number(teile[0]);
  const m = Number(teile[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

/** Dauer eines Termins in Minuten (0 für ganztägige Termine ohne Zeit). */
function eventDauerMinuten(ev: KalenderEvent): number {
  if (!ev.time) return 0;
  const start = parseMinuten(ev.time);
  if (start === null) return 0;
  const ende = parseMinuten(ev.endTime);
  if (ende === null) return 60;
  const diff = ende - start;
  return diff > 0 ? diff : 60;
}

/**
 * Berechnet die Auslastungs-Ampel für einen Tag aus einer bereits aufgeklappten
 * Liste von Terminvorkommen (ein Eintrag pro tatsächlichem Vorkommen).
 */
export function berechneAuslastungsAmpel(
  events: KalenderEvent[],
  dateIso: string,
  gruenSchwelleMin = 180,
  gelbSchwelleMin = 360
): AuslastungsAmpel {
  let gesamtMinuten = 0;
  for (const ev of events) {
    if (ev.date !== dateIso) continue;
    gesamtMinuten += eventDauerMinuten(ev);
  }

  if (gesamtMinuten <= gruenSchwelleMin) return "gruen";
  if (gesamtMinuten <= gelbSchwelleMin) return "gelb";
  return "rot";
}
