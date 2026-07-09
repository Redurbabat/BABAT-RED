import type { KalenderEvent } from "../../../../database/schema";

/** Ein Datenpunkt der 6-Monats-Trend-Sparkline: Monat + Gesamt-Termin-Anzahl. */
export interface MonatsTrendPunkt {
  monatsLabel: string;
  anzahl: number;
}

const MONATS_KUERZEL = [
  "Jan",
  "Feb",
  "Mär",
  "Apr",
  "Mai",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Okt",
  "Nov",
  "Dez",
];

/**
 * Berechnet die Anzahl aller Termine (alle Kategorien zusammen) je Monat für
 * die 6 Monate bis einschließlich `bisJahr`/`bisMonat` (0-indexiert, 0=Januar).
 * Pure Funktion: Referenz-Monat wird vom Aufrufer übergeben, nicht intern aus
 * Date.now() abgeleitet.
 */
export function berechneEventTrend(
  events: KalenderEvent[],
  bisJahr: number,
  bisMonat: number,
): MonatsTrendPunkt[] {
  const monate: { jahr: number; monat: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    let m = bisMonat - i;
    let j = bisJahr;
    while (m < 0) {
      m += 12;
      j -= 1;
    }
    monate.push({ jahr: j, monat: m });
  }

  const zaehler = new Map<string, number>();
  for (const ev of events) {
    if (!ev?.date) continue;
    const parsed = new Date(ev.date);
    if (Number.isNaN(parsed.getTime())) continue;
    const key = `${parsed.getFullYear()}-${parsed.getMonth()}`;
    zaehler.set(key, (zaehler.get(key) ?? 0) + 1);
  }

  return monate.map(({ jahr, monat }) => {
    const key = `${jahr}-${monat}`;
    const kurzJahr = String(jahr).slice(-2);
    return {
      monatsLabel: `${MONATS_KUERZEL[monat]} ${kurzJahr}`,
      anzahl: zaehler.get(key) ?? 0,
    };
  });
}
