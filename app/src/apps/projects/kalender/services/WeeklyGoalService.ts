import type { KalenderEvent } from "../../../../database/schema";

/**
 * RED Calendar — Wochenziel-Fortschritt (rein prop-getrieben).
 *
 * Der Ziel-Wert (z. B. "3x Sport pro Woche") wird vom Aufrufer übergeben —
 * dieser Service erfindet KEIN Schema-Feld und KEINE Persistenz. Er berechnet
 * nur, wie viele Termine einer Kategorie in der aktuellen ISO-Woche
 * (Montag–Sonntag) liegen, im Vergleich zum übergebenen Ziel.
 */
export interface ZielFortschritt {
  /** Anzahl der Termine dieser Kategorie in der aktuellen Woche. */
  erreicht: number;
  /** Übergebenes Wochenziel (Anzahl Termine). */
  ziel: number;
  /** Fortschritt in Prozent, gedeckelt bei 100. */
  prozent: number;
  /** true, wenn erreicht >= ziel (und ziel > 0). */
  geschafft: boolean;
}

/** Liefert Montag 00:00 der Woche, die `heute` (ISO "YYYY-MM-DD") enthält, als ISO-Datum. */
function wochenStart(heute: string): string {
  const d = new Date(`${heute}T00:00:00`);
  const wochentag = d.getDay(); // 0=So,1=Mo,...6=Sa
  const diffZuMontag = wochentag === 0 ? 6 : wochentag - 1;
  d.setDate(d.getDate() - diffZuMontag);
  return d.toISOString().slice(0, 10);
}

/** Liefert Sonntag der Woche, die `heute` (ISO "YYYY-MM-DD") enthält, als ISO-Datum. */
function wochenEnde(heute: string): string {
  const start = new Date(`${wochenStart(heute)}T00:00:00`);
  start.setDate(start.getDate() + 6);
  return start.toISOString().slice(0, 10);
}

/**
 * Berechnet den Wochenziel-Fortschritt für eine Kalender-Kategorie.
 *
 * @param events Alle Kalender-Termine (z. B. db.kalender).
 * @param catId Kategorie-ID, gegen die gefiltert wird (event.catId).
 * @param ziel Vom Aufrufer übergebenes Wochenziel (Anzahl Termine).
 * @param heute ISO-Datum ("YYYY-MM-DD") des Referenztages — bestimmt die Woche.
 */
export function berechneZielFortschritt(
  events: KalenderEvent[],
  catId: string,
  ziel: number,
  heute: string,
): ZielFortschritt {
  const start = wochenStart(heute);
  const ende = wochenEnde(heute);

  const erreicht = events.filter((e) => {
    if (e.catId !== catId) return false;
    return e.date >= start && e.date <= ende;
  }).length;

  const prozent = ziel > 0 ? Math.min(100, Math.round((erreicht / ziel) * 100)) : 0;
  const geschafft = ziel > 0 && erreicht >= ziel;

  return { erreicht, ziel, prozent, geschafft };
}
