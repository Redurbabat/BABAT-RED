import type { KalenderEvent } from "../../../../database/schema";

export interface WochenendeVergleich {
  werktageAnzahl: number;
  wochenendeAnzahl: number;
  werktageDurchschnitt: number;
  wochenendeDurchschnitt: number;
}

function runde2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function vergleicheWochenendeMitWerktagen(
  events: KalenderEvent[],
  anzahlWerktage: number,
  anzahlWochenendtage: number
): WochenendeVergleich {
  let werktageAnzahl = 0;
  let wochenendeAnzahl = 0;

  for (const event of events) {
    const tag = new Date(event.date).getDay();
    if (tag === 0 || tag === 6) {
      wochenendeAnzahl++;
    } else {
      werktageAnzahl++;
    }
  }

  const werktageDurchschnitt =
    anzahlWerktage > 0 ? runde2(werktageAnzahl / anzahlWerktage) : 0;
  const wochenendeDurchschnitt =
    anzahlWochenendtage > 0 ? runde2(wochenendeAnzahl / anzahlWochenendtage) : 0;

  return {
    werktageAnzahl,
    wochenendeAnzahl,
    werktageDurchschnitt,
    wochenendeDurchschnitt,
  };
}
