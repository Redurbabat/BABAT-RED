import type { Kategorie, KalenderEvent } from "../../../../database/schema";

export interface LegendenEintrag {
  id: string;
  name: string;
  farbe: string;
  anzahlEvents: number;
}

/** Baut die Kategorie-Farblegende: eine Zeile pro Kategorie, sortiert nach Event-Anzahl absteigend. */
export function baueLegende(kategorien: Kategorie[], events: KalenderEvent[]): LegendenEintrag[] {
  const eintraege: LegendenEintrag[] = kategorien.map((k) => ({
    id: k.id,
    name: k.name,
    farbe: k.color,
    anzahlEvents: events.filter((e) => e.catId === k.id).length,
  }));

  return eintraege.sort((a, b) => b.anzahlEvents - a.anzahlEvents);
}
