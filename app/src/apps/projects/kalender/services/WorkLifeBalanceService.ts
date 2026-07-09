import type { KalenderEvent, Kategorie } from "../../../../database/schema";

/**
 * Deutsche Schlüsselwörter, die auf eine ARBEITS-Kategorie hindeuten.
 * Es gibt in `Kategorie` (nur id/name/color) kein explizites "ist das Arbeit?"-Feld —
 * daher wird der Kategoriename als Heuristik per Teilstring-Suche (lowercase) geprüft.
 */
export const ARBEITS_SCHLUESSELWOERTER: string[] = [
  "arbeit",
  "job",
  "meeting",
  "büro",
  "buero",
  "projekt",
  "kunde",
  "termin geschäftlich",
  "geschäftlich",
  "geschaeftlich",
  "schule",
  "uni",
  "firma",
  "kollege",
  "chef",
  "baustelle",
  "schicht",
];

export interface BalanceErgebnis {
  arbeitAnzahl: number;
  privatAnzahl: number;
  /**
   * Prozentualer Anteil (0–100) der Arbeits-Termine an allen Terminen.
   * WICHTIG: Bei 0 Terminen insgesamt wird bewusst 50 zurückgegeben (neutrale Mitte),
   * damit ein leerer Kalender nicht fälschlich als "100% Arbeit" oder "0% Arbeit"
   * (also komplett schief) angezeigt wird.
   */
  arbeitAnteil: number;
}

function istArbeitsKategorie(name: string): boolean {
  const lower = name.toLowerCase();
  return ARBEITS_SCHLUESSELWOERTER.some((wort) => lower.includes(wort));
}

/**
 * Berechnet, wie viele Termine (heuristisch anhand des Kategorienamens) als
 * "Arbeit" bzw. "Privat" gelten. Rein deterministisch, kein Zufall/Datum-Abhängigkeit
 * außer den übergebenen Events.
 */
export function berechneBalance(
  events: KalenderEvent[],
  kategorien: Kategorie[]
): BalanceErgebnis {
  const kategorieNameById = new Map<string, string>();
  for (const kat of kategorien) {
    kategorieNameById.set(kat.id, kat.name);
  }

  let arbeitAnzahl = 0;
  let privatAnzahl = 0;

  for (const event of events) {
    const name = kategorieNameById.get(event.catId) ?? "";
    if (istArbeitsKategorie(name)) {
      arbeitAnzahl++;
    } else {
      privatAnzahl++;
    }
  }

  const gesamt = arbeitAnzahl + privatAnzahl;
  const arbeitAnteil = gesamt > 0 ? Math.round((arbeitAnzahl / gesamt) * 100) : 50;

  return { arbeitAnzahl, privatAnzahl, arbeitAnteil };
}
