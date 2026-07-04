import type { EcosystemData, EcoSpace, EcoTopic } from "./types";
import raw from "./data/ecosystem.json";

const data = raw as EcosystemData;

/** Alle 75 RED Spaces. */
export function alleSpaces(): EcoSpace[] {
  return data.spaces;
}

/** Ein Space per id (z. B. "red-atlas"). */
export function spaceById(id: string): EcoSpace | undefined {
  return data.spaces.find((s) => s.id === id);
}

/** Alle Topics eines Space. */
export function topicsVonSpace(spaceId: string): EcoTopic[] {
  return data.topics.filter((t) => t.redSpaceId === spaceId);
}

/** Anzahl Topics je Space (für Kachel-Badges). */
export function topicCount(spaceId: string): number {
  let n = 0;
  for (const t of data.topics) if (t.redSpaceId === spaceId) n++;
  return n;
}

/** Verbundene Spaces (als Objekte, unbekannte ids werden verworfen). */
export function nachbarn(spaceId: string): EcoSpace[] {
  const space = spaceById(spaceId);
  if (!space) return [];
  return space.connectedSpaces
    .map((id) => spaceById(id))
    .filter((s): s is EcoSpace => !!s);
}

/** Kategorien mit Anzahl, sortiert nach Häufigkeit. */
export function kategorien(): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const s of data.spaces) map.set(s.category, (map.get(s.category) ?? 0) + 1);
  return [...map.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Volltext-Suche über Spaces (Name, Beschreibung, Zweck). */
export function sucheSpaces(q: string): EcoSpace[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return data.spaces;
  return data.spaces.filter((s) =>
    `${s.redName} ${s.displayName} ${s.shortDescription} ${s.purpose} ${s.category}`
      .toLowerCase()
      .includes(needle),
  );
}

export const ECOSYSTEM_TOTALS = {
  spaces: data.spaces.length,
  topics: data.topics.length,
};
