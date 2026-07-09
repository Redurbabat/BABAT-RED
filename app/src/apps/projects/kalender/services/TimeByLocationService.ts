import type { KalenderEvent } from "../../../../database/schema";

/** Zeitbudget je Ort (Minuten), abgeleitet aus Termin-Zeiten. */
export interface OrtZeitbudget {
  ort: string;
  minuten: number;
}

function parseMinuten(hhmm: string): number | null {
  if (!hhmm) return null;
  const teile = hhmm.split(":");
  if (teile.length !== 2) return null;
  const h = Number(teile[0]);
  const m = Number(teile[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

/** Dauer eines Termins in Minuten (nur Start/Ende am selben Tag berücksichtigt). */
function eventDauerMinuten(ev: KalenderEvent): number {
  if (!ev.time) return 0;
  const start = parseMinuten(ev.time);
  if (start === null) return 0;
  const ende = parseMinuten(ev.endTime);
  if (ende === null) return 0;
  const diff = ende - start;
  return diff > 0 ? diff : 0;
}

/**
 * Summiert die Termin-Zeit je Ort (`ort`-Feld) über eine Liste von
 * Terminvorkommen. Termine ohne Ort oder ohne auswertbare Zeiten
 * werden ignoriert. Ergebnis absteigend nach Minuten, auf Top 10 gekappt.
 */
export function berechneZeitProOrt(events: KalenderEvent[]): OrtZeitbudget[] {
  const summen = new Map<string, number>();
  for (const ev of events) {
    const ort = ev.ort?.trim();
    if (!ort) continue;
    const dauer = eventDauerMinuten(ev);
    if (dauer <= 0) continue;
    summen.set(ort, (summen.get(ort) ?? 0) + dauer);
  }

  const ergebnis: OrtZeitbudget[] = Array.from(summen.entries()).map(
    ([ort, minuten]) => ({ ort, minuten })
  );

  ergebnis.sort((a, b) => b.minuten - a.minuten);
  return ergebnis.slice(0, 10);
}
