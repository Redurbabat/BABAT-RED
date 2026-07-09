import type { LexisGraphEdge, LexisGraphNode } from "../../../../database/schema";
import { GRAMM } from "../../lexis/data/grammatik";

/* 🌱 Grammatik-Progression (LX-070): ALLE GRAMM-Themen (Deutsch, A1→B1)
 * als Knoten mit echten Refs + Curriculums-Kette. GENERIERT aus der
 * EINEN GRAMM-Quelle — nichts dupliziert, IDs deterministisch. */

const T = "2026-07-09T00:00:00.000Z";

export function baueGrammatikSeed(): { nodes: LexisGraphNode[]; edges: LexisGraphEdge[] } {
  const nodes: LexisGraphNode[] = [];
  const edges: LexisGraphEdge[] = [];
  const niveaus = Object.keys(GRAMM);
  let vorherLetzter: string | null = null;
  for (const niveau of niveaus) {
    let vorher: string | null = null;
    for (const t of GRAMM[niveau]) {
      const id = "lgn_seed_gr_" + t.id;
      nodes.push({
        id, type: "grammatik", title: t.name,
        description: t.erkl.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 140),
        language: "de", level: niveau, tags: ["grammatik"], mastery: 0,
        ref: { art: "grammatik", refId: t.id }, createdAt: T, updatedAt: T,
      });
      if (vorher) {
        edges.push({ id: "lge_seed_gr_" + t.id, from: vorher, to: id, relation: "prerequisite_of", strength: "soft", explanation: "Curriculums-Reihenfolge im Grammatik-Studio" });
      } else if (vorherLetzter) {
        edges.push({ id: "lge_seed_gr_" + t.id, from: vorherLetzter, to: id, relation: "prerequisite_of", strength: "hard", explanation: `${niveau} baut auf dem vorherigen Niveau auf` });
      }
      vorher = id;
    }
    vorherLetzter = vorher;
  }
  return { nodes, edges };
}
