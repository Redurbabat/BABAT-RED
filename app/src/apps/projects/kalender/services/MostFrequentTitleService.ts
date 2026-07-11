import type { KalenderEvent } from "../../../../database/schema";

export interface HaeufigsterTitel {
  titel: string;
  anzahl: number;
}

/**
 * Findet den am häufigsten EXAKT wiederkehrenden Termin-Titel (im Gegensatz
 * zu TitleWordFrequencyService, das einzelne WÖRTER innerhalb von Titeln
 * zählt — hier zählt der komplette, getrimmte Titel als Ganzes, z. B.
 * "Zahnarzt" das 5-mal separat im Kalender vorkommt).
 *
 * Gruppiert das rohe `db.kalender`-Array nach exaktem, getrimmtem Titel
 * (Groß-/Kleinschreibung bleibt erhalten — "Zahnarzt" und "zahnarzt" gelten
 * als unterschiedliche Titel). Liefert nur EINEN Titel: den mit der höchsten
 * Anzahl; bei Gleichstand gewinnt die alphabetisch kleinere Schreibweise.
 *
 * Schwellenwert: Ein Titel mit nur 1 Vorkommen ist kein "häufigster" Titel —
 * daher liefert diese Funktion `null`, wenn kein Titel mindestens 2× vorkommt.
 * Rein/deterministisch — kein Zugriff auf globalen Zustand.
 */
export function findeHaeufigstenTitel(
  alleEvents: KalenderEvent[],
): HaeufigsterTitel | null {
  const zaehler = new Map<string, number>();
  for (const event of alleEvents) {
    const titel = event.title?.trim();
    if (!titel) continue;
    zaehler.set(titel, (zaehler.get(titel) ?? 0) + 1);
  }

  let bester: HaeufigsterTitel | null = null;
  for (const [titel, anzahl] of zaehler.entries()) {
    if (anzahl < 2) continue;
    if (
      !bester ||
      anzahl > bester.anzahl ||
      (anzahl === bester.anzahl && titel.localeCompare(bester.titel) < 0)
    ) {
      bester = { titel, anzahl };
    }
  }
  return bester;
}
