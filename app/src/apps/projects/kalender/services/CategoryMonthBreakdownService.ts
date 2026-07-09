import type { KalenderEvent, Kategorie } from "../../../../database/schema";

/** Eine Zelle der Kategorie×Monat-Aufschlüsselung (Welle: Kalender-Analyse). */
export interface MonatsZelle {
  monat: number; // 0-11
  catId: string;
  anzahl: number;
}

/**
 * Zählt pro Kategorie und Monat die Anzahl der Termine im übergebenen Jahr.
 * Rein/deterministisch: liefert nur Zellen mit mind. 1 Termin (spart Speicher/Render).
 */
export function berechneMonatsAufschluesselung(
  events: KalenderEvent[],
  kategorien: Kategorie[]
): MonatsZelle[] {
  const bekannteKatIds = new Set(kategorien.map((k) => k.id));
  const zaehler = new Map<string, number>();

  for (const ev of events) {
    if (!ev?.date || !ev.catId) continue;
    if (!bekannteKatIds.has(ev.catId)) continue;
    const d = new Date(ev.date);
    if (Number.isNaN(d.getTime())) continue;
    const monat = d.getMonth();
    const schluessel = `${monat}::${ev.catId}`;
    zaehler.set(schluessel, (zaehler.get(schluessel) ?? 0) + 1);
  }

  const ergebnis: MonatsZelle[] = [];
  for (const [schluessel, anzahl] of zaehler.entries()) {
    const [monatStr, catId] = schluessel.split("::");
    ergebnis.push({ monat: Number(monatStr), catId, anzahl });
  }
  return ergebnis;
}
