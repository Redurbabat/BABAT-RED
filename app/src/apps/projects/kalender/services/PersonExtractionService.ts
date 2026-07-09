import type { KalenderEvent } from "../../../../database/schema";

/** Extrahiert @erwähnungen-Personen aus einem Text, kleingeschrieben & dedupliziert, in Auftrittsreihenfolge. */
export function extractPersons(text: string): string[] {
  if (!text) return [];
  const re = /@([\p{L}\d_-]+)/gu;
  const gefunden: string[] = [];
  const gesehen = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = re.exec(text)) !== null) {
    const person = match[1].toLowerCase();
    if (!gesehen.has(person)) {
      gesehen.add(person);
      gefunden.push(person);
    }
  }
  return gefunden;
}

/** Alle Personen eines Termins (Titel + Notiz), dedupliziert. */
export function allePersonenEines(event: KalenderEvent): string[] {
  const aus_titel = extractPersons(event.title);
  const aus_notiz = extractPersons(event.note);
  const gesehen = new Set<string>();
  const ergebnis: string[] = [];
  for (const person of [...aus_titel, ...aus_notiz]) {
    if (!gesehen.has(person)) {
      gesehen.add(person);
      ergebnis.push(person);
    }
  }
  return ergebnis;
}

export interface PersonHaeufigkeit {
  person: string;
  anzahl: number;
}

/** Zählt Vorkommen aller Personen über alle Termine, absteigend sortiert. */
export function personHaeufigkeiten(events: KalenderEvent[]): PersonHaeufigkeit[] {
  const zaehler = new Map<string, number>();
  for (const event of events) {
    for (const person of allePersonenEines(event)) {
      zaehler.set(person, (zaehler.get(person) ?? 0) + 1);
    }
  }
  return [...zaehler.entries()]
    .map(([person, anzahl]) => ({ person, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl);
}

/** Filtert Termine, an denen die gegebene Person erwähnt wird (ohne @, case-insensitive). */
export function filterByPerson(events: KalenderEvent[], person: string): KalenderEvent[] {
  const gesucht = person.toLowerCase();
  return events.filter((event) => allePersonenEines(event).includes(gesucht));
}
