import type { KalenderEvent } from "../../../../database/schema";

/** Extrahiert #hashtag-Tags aus einem Text, kleingeschrieben & dedupliziert, in Auftrittsreihenfolge. */
export function extractTags(text: string): string[] {
  if (!text) return [];
  const re = /#([\p{L}\d_-]+)/gu;
  const gefunden: string[] = [];
  const gesehen = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const tag = match[1].toLowerCase();
    if (!gesehen.has(tag)) {
      gesehen.add(tag);
      gefunden.push(tag);
    }
  }
  return gefunden;
}

/** Alle Tags eines Termins (Titel + Notiz), dedupliziert. */
export function alleTagsEines(event: KalenderEvent): string[] {
  const aus_titel = extractTags(event.title);
  const aus_notiz = extractTags(event.note);
  const gesehen = new Set<string>();
  const ergebnis: string[] = [];
  for (const tag of [...aus_titel, ...aus_notiz]) {
    if (!gesehen.has(tag)) {
      gesehen.add(tag);
      ergebnis.push(tag);
    }
  }
  return ergebnis;
}

export interface TagHaeufigkeit {
  tag: string;
  anzahl: number;
}

/** Zählt Vorkommen aller Tags über alle Termine, absteigend sortiert. */
export function tagHaeufigkeiten(events: KalenderEvent[]): TagHaeufigkeit[] {
  const zaehler = new Map<string, number>();
  for (const event of events) {
    for (const tag of alleTagsEines(event)) {
      zaehler.set(tag, (zaehler.get(tag) ?? 0) + 1);
    }
  }
  return [...zaehler.entries()]
    .map(([tag, anzahl]) => ({ tag, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl);
}

/** Filtert Termine, die den gegebenen Tag tragen (ohne #, case-insensitive). */
export function filterByTag(events: KalenderEvent[], tag: string): KalenderEvent[] {
  const gesucht = tag.toLowerCase();
  return events.filter((event) => alleTagsEines(event).includes(gesucht));
}
