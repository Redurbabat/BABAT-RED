import type { EcosystemData, EcoSpace, EcoTopic, EcoConnection } from "./types";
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

/** Alle Space→Space-Kanten (392). */
export function alleConnections(): EcoConnection[] {
  return data.connections;
}

/** Kanten, die einen Space berühren (Quelle oder Ziel) — „Was hängt womit zusammen?". */
export function kantenVon(spaceId: string): EcoConnection[] {
  return data.connections.filter(
    (c) => c.sourceId === spaceId || c.targetId === spaceId,
  );
}

export type CeoHint = {
  source: EcoSpace;
  target: EcoSpace;
  relationType: string;
  insight: string;
};

/** RED-CEO-Empfehlungen: „Was solltest du als Nächstes verbinden?"
 * Aus den recommends/improves-Kanten, stärkste zuerst (deterministisch). */
export function topEmpfehlungen(n = 4): CeoHint[] {
  return data.connections
    .filter((c) => c.relationType === "recommends" || c.relationType === "improves")
    .sort((a, b) => b.strength - a.strength || a.sourceId.localeCompare(b.sourceId))
    .map((c) => {
      const source = spaceById(c.sourceId);
      const target = spaceById(c.targetId);
      if (!source || !target) return null;
      return { source, target, relationType: c.relationType, insight: c.redCeoInsight };
    })
    .filter((x): x is CeoHint => !!x)
    .slice(0, n);
}

/** Farben je Relationstyp (für Graph-Kanten). */
export const RELATION_COLORS: Record<string, string> = {
  feeds_into: "#7dd3fc",
  depends_on: "#fb7185",
  improves: "#34d399",
  analyzes: "#a78bfa",
  visualizes: "#f0abfc",
  stores_data_for: "#94a3b8",
  creates_tasks_for: "#fbbf24",
  gives_context_to: "#67e8f9",
  warns_about: "#f97316",
  recommends: "#38bdf8",
  automates: "#c084fc",
  learns_from: "#4ade80",
};

/** Kategorie-Farben (Fallback aus colorHint der Spaces). */
export function categoryColor(category: string): string {
  const s = data.spaces.find((sp) => sp.category === category);
  return s?.colorHint ?? "#a78bfa";
}

export const ECOSYSTEM_TOTALS = {
  spaces: data.spaces.length,
  topics: data.topics.length,
  connections: data.connections.length,
};
