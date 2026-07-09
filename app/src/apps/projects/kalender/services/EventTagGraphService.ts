import type { KalenderEvent } from "../../../../database/schema";
import { alleTagsEines } from "./TagExtractionService";

/** Ein Tag-Knoten mit Auftritts-Anzahl über alle Termine. */
export interface GraphKnoten {
  tag: string;
  anzahl: number;
}

/** Eine Kante zwischen zwei Tags, die zusammen auf mind. einem Termin vorkommen. */
export interface GraphKante {
  von: string;
  bis: string;
  staerke: number;
}

export interface TagGraph {
  knoten: GraphKnoten[];
  kanten: GraphKante[];
}

const MAX_KANTEN = 30;

/**
 * Baut einen einfachen Ko-Okkurrenz-Graphen: zwei Tags sind "verbunden",
 * wenn sie auf demselben Termin gemeinsam vorkommen. Kein visuelles
 * Node-Link-Layout — nur die Rohdaten (Knoten+Kanten mit Gewichten).
 */
export function buildeTagGraph(events: KalenderEvent[]): TagGraph {
  const knotenZaehler = new Map<string, number>();
  const kantenZaehler = new Map<string, number>();

  for (const event of events) {
    const tags = alleTagsEines(event);
    for (const tag of tags) {
      knotenZaehler.set(tag, (knotenZaehler.get(tag) ?? 0) + 1);
    }
    for (let i = 0; i < tags.length; i++) {
      for (let j = i + 1; j < tags.length; j++) {
        const [a, b] = [tags[i], tags[j]].sort();
        if (a === b) continue;
        const schluessel = `${a}|${b}`;
        kantenZaehler.set(schluessel, (kantenZaehler.get(schluessel) ?? 0) + 1);
      }
    }
  }

  const knoten: GraphKnoten[] = [...knotenZaehler.entries()]
    .map(([tag, anzahl]) => ({ tag, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl);

  const kanten: GraphKante[] = [...kantenZaehler.entries()]
    .map(([schluessel, staerke]) => {
      const [von, bis] = schluessel.split("|");
      return { von, bis, staerke };
    })
    .sort((a, b) => b.staerke - a.staerke)
    .slice(0, MAX_KANTEN);

  return { knoten, kanten };
}
