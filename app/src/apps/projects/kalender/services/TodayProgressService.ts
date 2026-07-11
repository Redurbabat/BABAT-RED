import type { KalenderEvent } from "../../../../database/schema";

/** Fortschritt des heutigen Tages: wie viele Termine sind schon vorbei vs. stehen noch bevor. */
export interface TagesFortschritt {
  vorbei: number;
  bevorstehend: number;
  gesamt: number;
}

/** Prüft, ob ein "HH:MM"-String ein gültiges Uhrzeit-Format hat. */
function istGueltigeUhrzeit(wert: string | undefined | null): wert is string {
  if (!wert) return false;
  return /^\d{1,2}:\d{2}$/.test(wert.trim());
}

/** Wandelt "HH:MM" in Minuten seit Mitternacht um, für einen Vergleich als Zahl. */
function zuMinuten(uhrzeit: string): number {
  const [h, m] = uhrzeit.trim().split(":");
  return Number(h) * 60 + Number(m);
}

/**
 * Berechnet, wie viele der übergebenen (bereits auf "heute" gefilterten) Termine
 * gemessen an `jetztUhrzeit` ("HH:MM") schon vorbei sind bzw. noch bevorstehen.
 * Ganztägige oder Termine ohne verwertbare Uhrzeit gelten konservativ als "bevorstehend".
 * Rein deterministisch — ruft nie selbst Date.now()/new Date() auf.
 */
export function berechneTagesFortschritt(
  heutigeEvents: KalenderEvent[],
  jetzUhrzeit: string
): TagesFortschritt {
  const gesamt = heutigeEvents.length;
  if (gesamt === 0) {
    return { vorbei: 0, bevorstehend: 0, gesamt: 0 };
  }

  const jetztMin = istGueltigeUhrzeit(jetzUhrzeit) ? zuMinuten(jetzUhrzeit) : null;

  let vorbei = 0;
  for (const ev of heutigeEvents) {
    if (jetztMin !== null && istGueltigeUhrzeit(ev.time) && zuMinuten(ev.time) < jetztMin) {
      vorbei++;
    }
  }

  return { vorbei, bevorstehend: gesamt - vorbei, gesamt };
}
