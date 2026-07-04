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

const out = { generatedBy: "_buildData.mjs", spaces, topics };
writeFileSync(join(here, "ecosystem.json"), JSON.stringify(out));
console.log(JSON.stringify({ spaces: spaces.length, topics: topics.length }));
