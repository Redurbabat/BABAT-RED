import type { KalenderEvent } from "../../../../database/schema";

// ⚠️ Ehrlicher Hinweis: Dies ist bewusst eine SIMPLE Heuristik, KEINE echte
// Routenberechnung. Es gibt keine Karten-/Verkehrs-API, keine echte
// Fahrzeit-Schätzung — nur ein pauschaler Rüstzeit-Puffer (Standard 20 Min.),
// der für JEDES Ereignis mit Ort+Uhrzeit gleich groß ist. Wer eine echte
// Fahrzeit braucht, muss RED Atlas / eine externe Routen-API nutzen.

export interface PufferVorschlag {
  ereignis: KalenderEvent;
  pufferVorMin: number;
  empfohleneAbfahrt: string | null;
}

function ziehMinutenAb(time: string, minuten: number): string | null {
  const teile = time.split(":");
  if (teile.length !== 2) return null;
  const stunden = Number(teile[0]);
  const min = Number(teile[1]);
  if (!Number.isFinite(stunden) || !Number.isFinite(min)) return null;

  const gesamtMin = stunden * 60 + min - minuten;
  if (gesamtMin < 0) return null; // vor Mitternacht wäre es der Vortag — nicht sinnvoll darstellbar

  const h = Math.floor(gesamtMin / 60);
  const m = gesamtMin % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function schlagePufferVor(
  events: KalenderEvent[],
  dateIso: string,
  standardPufferMin = 20,
): PufferVorschlag[] {
  const vorschlaege: PufferVorschlag[] = [];

  for (const event of events) {
    if (event.date !== dateIso) continue;
    if (!event.ort || !event.time) continue;

    vorschlaege.push({
      ereignis: event,
      pufferVorMin: standardPufferMin,
      empfohleneAbfahrt: ziehMinutenAb(event.time, standardPufferMin),
    });
  }

  return vorschlaege;
}
