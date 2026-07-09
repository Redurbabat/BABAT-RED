import type { KalenderEvent } from "../../../../database/schema";

export interface DuplikatPaar {
  a: KalenderEvent;
  b: KalenderEvent;
  grund: string;
}

function norm(title: string): string {
  return title.trim().toLowerCase();
}

export function findDuplicateEvents(events: KalenderEvent[]): DuplikatPaar[] {
  const out: DuplikatPaar[] = [];
  for (let i = 0; i < events.length; i++) {
    const a = events[i];
    for (let j = i + 1; j < events.length; j++) {
      const b = events[j];
      if (a.id === b.id) continue;
      if (norm(a.title) !== norm(b.title)) continue;
      if (a.date !== b.date) continue;
      if ((a.time || "") === (b.time || "") && a.time) {
        out.push({ a, b, grund: "Exakt gleicher Titel, Datum und Zeit" });
      } else {
        out.push({ a, b, grund: "Gleicher Titel und Datum, unterschiedliche Zeit" });
      }
    }
  }
  return out;
}
