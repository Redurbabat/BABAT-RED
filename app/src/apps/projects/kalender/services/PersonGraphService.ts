import type { KalenderEvent } from "../../../../database/schema";
import { allePersonenEines } from "./PersonExtractionService";

/** Ein Personen-Knoten mit Auftritts-Anzahl über alle Termine. */
export interface PersonKnoten {
  person: string;
  anzahl: number;
}

/** Eine Kante zwischen zwei Personen, die zusammen auf mind. einem Termin vorkommen. */
export interface PersonKante {
  von: string;
  bis: string;
  staerke: number;
}

export interface PersonGraph {
  knoten: PersonKnoten[];
  kanten: PersonKante[];
}

const MAX_KANTEN = 30;

/**
 * Baut einen einfachen Ko-Okkurrenz-Graphen: zwei Personen sind "verbunden",
 * wenn sie auf demselben Termin gemeinsam erwähnt werden. Kein visuelles
 * Node-Link-Layout — nur die Rohdaten (Knoten+Kanten mit Gewichten).
 */
export function buildePersonGraph(events: KalenderEvent[]): PersonGraph {
  const knotenZaehler = new Map<string, number>();
  const kantenZaehler = new Map<string, number>();

  for (const event of events) {
    const personen = allePersonenEines(event);
    for (const person of personen) {
      knotenZaehler.set(person, (knotenZaehler.get(person) ?? 0) + 1);
    }
    for (let i = 0; i < personen.length; i++) {
      for (let j = i + 1; j < personen.length; j++) {
        const [a, b] = [personen[i], personen[j]].sort();
        if (a === b) continue;
        const schluessel = `${a}|${b}`;
        kantenZaehler.set(schluessel, (kantenZaehler.get(schluessel) ?? 0) + 1);
      }
    }
  }

  const knoten: PersonKnoten[] = [...knotenZaehler.entries()]
    .map(([person, anzahl]) => ({ person, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl);

  const kanten: PersonKante[] = [...kantenZaehler.entries()]
    .map(([schluessel, staerke]) => {
      const [von, bis] = schluessel.split("|");
      return { von, bis, staerke };
    })
    .sort((a, b) => b.staerke - a.staerke)
    .slice(0, MAX_KANTEN);

  return { knoten, kanten };
}
