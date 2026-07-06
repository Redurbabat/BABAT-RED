// Erzeugt die kompakte App-Datenquelle aus brain/red-ecosystem/*.json.
// Reproduzierbar: `node app/src/features/ecosystem/data/_buildData.mjs`
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const brain = join(here, "..", "..", "..", "..", "..", "brain", "red-ecosystem");
const read = (f) => JSON.parse(readFileSync(join(brain, f), "utf8"));

const spacesRaw = read("redSpaces.json").spaces;
const topicsRaw = read("redTopics.json").topics;
const connsRaw = read("redConnections.json").connections;

const spaces = spacesRaw.map((s) => ({
  id: s.id,
  redName: s.redName,
  displayName: s.displayName,
  category: s.category,
  icon: s.icon,
  colorHint: s.colorHint,
  shortDescription: s.shortDescription,
  longDescription: s.longDescription,
  purpose: s.purpose,
  whyItExists: s.whyItExists,
  inspirationApps: s.inspirationApps || [],
  coreFeatures: s.coreFeatures || [],
  advancedFeatures: s.advancedFeatures || [],
  exampleContent: s.exampleContent || [],
  aiFunctions: s.aiFunctions || [],
  connectedSpaces: s.connectedSpaces || [],
  roadmap: s.roadmap || {},
  privacyLevel: s.privacyLevel,
  redCeoRole: s.redCeoRole,
}));

const topics = topicsRaw.map((t) => ({
  id: t.id,
  title: t.title,
  redSpaceId: t.redSpaceId,
  category: t.category,
  difficulty: t.difficulty,
  priority: t.priority,
}));

// Nur Space→Space-Kanten (Topic-Kanten sind zu viele fuers Bundle).
const spaceIds = new Set(spaces.map((s) => s.id));
const connections = connsRaw
  .filter((c) => spaceIds.has(c.sourceId) && spaceIds.has(c.targetId))
  .map((c) => ({
    sourceId: c.sourceId,
    targetId: c.targetId,
    relationType: c.relationType,
    strength: c.strength,
    description: c.description,
    redCeoInsight: c.redCeoInsight,
  }));

const out = { generatedBy: "_buildData.mjs", spaces, topics, connections };
// Audit D1: Ziel ist jetzt public/ (lazy fetch statt Bundle-Import)
writeFileSync(join(here, "..", "..", "..", "..", "public", "ecosystem.json"), JSON.stringify(out));

// Winzige CEO-Empfehlungen (recommends/improves) — vorberechnet & aufgelöst,
// damit das Dashboard-Widget NICHT die ganze ecosystem.json ins Haupt-Bundle zieht.
const spaceMap = new Map(spaces.map((s) => [s.id, s]));
const ceoHints = connections
  .filter((c) => c.relationType === "recommends" || c.relationType === "improves")
  .sort((a, b) => b.strength - a.strength || a.sourceId.localeCompare(b.sourceId))
  .map((c) => {
    const s = spaceMap.get(c.sourceId), t = spaceMap.get(c.targetId);
    if (!s || !t) return null;
    return {
      sourceName: s.displayName, sourceIcon: s.icon,
      targetName: t.displayName,
      relationType: c.relationType, insight: c.redCeoInsight,
    };
  })
  .filter(Boolean)
  .slice(0, 8);
writeFileSync(join(here, "ceoHints.json"), JSON.stringify({ generatedBy: "_buildData.mjs", hints: ceoHints }));

console.log(JSON.stringify({ spaces: spaces.length, topics: topics.length, connections: connections.length, ceoHints: ceoHints.length }));
