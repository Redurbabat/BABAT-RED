import type { DB, LexisGraphEdge, LexisGraphNode } from "../../../../database/schema";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { leseLexis } from "../../lexis/services/LexisService";
import { SEED_EDGES, SEED_NODES } from "../data/seedKurmanci";

/* ============================================================
 * 🕸 RED Lexis Graph Engine — Lern-Wissensnetz mit Voraussetzungs-DAG.
 * Prinzip nach Marble os-taxonomy (Micro-Topics + Prerequisite-Kanten
 * mit hard/soft + Begründung), CLEAN-ROOM umgesetzt — kein Code/keine
 * Daten kopiert (Begründung: docs/architecture/OS_TAXONOMY_LEXIS.md).
 * Local-first, ohne KI. Lesen leseRedOs (Kopie), Schreiben ros (in-place).
 * Mastery: gemeistert ≥ 80 · schwach < 50 · Wort-Refs werden aus dem
 * echten Trainingsstand (srsWdh) ABGELEITET, nie doppelt gespeichert.
 * ============================================================ */

export const MEISTER_SCHWELLE = 80;
export const SCHWACH_SCHWELLE = 50;

const jetzt = () => new Date().toISOString();
const gid = (p: string) => p + "_" + Math.random().toString(36).slice(2, 10);

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function getNodes(db: DB): LexisGraphNode[] {
  return leseRedOs(db).lexisGraph?.nodes ?? [];
}
export function getEdges(db: DB): LexisGraphEdge[] {
  return leseRedOs(db).lexisGraph?.edges ?? [];
}

/** Schreiben (nur in Mutatoren): ros(db) in-place + self-heal. */
function graphInPlace(db: DB): { nodes: LexisGraphNode[]; edges: LexisGraphEdge[] } {
  const r = ros(db);
  if (!r.lexisGraph) r.lexisGraph = { nodes: [], edges: [] };
  if (!Array.isArray(r.lexisGraph.nodes)) r.lexisGraph.nodes = [];
  if (!Array.isArray(r.lexisGraph.edges)) r.lexisGraph.edges = [];
  return r.lexisGraph;
}

/** Mastery eines Knotens — bei Wort-Referenz aus dem echten SRS-Stand abgeleitet. */
export function masteryVon(db: DB, node: LexisGraphNode): number {
  if (node.ref?.art === "wort") {
    const lx = leseLexis(db);
    for (const sp of Object.values(lx.sprachen)) {
      const w = sp?.woerter.find((x) => x.id === node.ref!.refId);
      if (w) return Math.min(100, (w.srsWdh ?? 0) * 33 + (w.srsWdh ? 1 : 0));
    }
    return 0;
  }
  return Math.max(0, Math.min(100, node.mastery ?? 0));
}

/* — CRUD-Mutatoren — */

export function addNode(n: Omit<LexisGraphNode, "id" | "createdAt" | "updatedAt">) {
  return (db: DB) => {
    graphInPlace(db).nodes.push({ ...n, id: gid("lgn"), createdAt: jetzt(), updatedAt: jetzt() });
  };
}

export function updateNode(id: string, patch: Partial<Omit<LexisGraphNode, "id" | "createdAt">>) {
  return (db: DB) => {
    const n = graphInPlace(db).nodes.find((x) => x.id === id);
    if (n) Object.assign(n, patch, { updatedAt: jetzt() });
  };
}

/** Löscht den Knoten UND alle Kanten, die ihn berühren (keine Geister-Kanten). */
export function deleteNode(id: string) {
  return (db: DB) => {
    const g = graphInPlace(db);
    const i = g.nodes.findIndex((x) => x.id === id);
    if (i >= 0) g.nodes.splice(i, 1);
    g.edges = g.edges.filter((e) => e.from !== id && e.to !== id);
  };
}

export function addEdge(e: Omit<LexisGraphEdge, "id">) {
  return (db: DB) => {
    const g = graphInPlace(db);
    if (e.from === e.to) return; // keine Selbst-Kanten
    if (g.edges.some((x) => x.from === e.from && x.to === e.to && x.relation === e.relation)) return; // Duplikat
    if (e.relation === "prerequisite_of" && erzeugtZyklus(g.edges, e.from, e.to)) return; // DAG schützen
    g.edges.push({ ...e, id: gid("lge") });
  };
}

export function removeEdge(id: string) {
  return (db: DB) => {
    const g = graphInPlace(db);
    const i = g.edges.findIndex((x) => x.id === id);
    if (i >= 0) g.edges.splice(i, 1);
  };
}

/** Würde die neue prerequisite_of-Kante from→to einen Zyklus erzeugen?
 * (to darf nicht bereits — transitiv — Voraussetzung von from sein.) */
function erzeugtZyklus(edges: LexisGraphEdge[], from: string, to: string): boolean {
  const stack = [from];
  const gesehen = new Set<string>();
  while (stack.length) {
    const n = stack.pop()!;
    if (n === to && n !== from) return true;
    if (gesehen.has(n)) continue;
    gesehen.add(n);
    for (const e of edges) if (e.relation === "prerequisite_of" && e.to === n) stack.push(e.from);
  }
  return gesehen.has(to);
}

/** Start-DAG Kurmancî A1 einspielen — idempotent (nur wenn der Graph leer ist). */
export function seedGraph() {
  return (db: DB) => {
    const g = graphInPlace(db);
    if (g.nodes.length > 0) return;
    g.nodes.push(...SEED_NODES.map((n) => ({ ...n, tags: [...n.tags] })));
    g.edges.push(...SEED_EDGES.map((e) => ({ ...e })));
  };
}

/* — Abfragen — */

/** Direkte Voraussetzungen eines Knotens (Kanten X --prerequisite_of--> node). */
export function getPrerequisites(db: DB, nodeId: string): { node: LexisGraphNode; edge: LexisGraphEdge }[] {
  const nodes = getNodes(db);
  return getEdges(db)
    .filter((e) => e.relation === "prerequisite_of" && e.to === nodeId)
    .map((edge) => ({ edge, node: nodes.find((n) => n.id === edge.from)! }))
    .filter((x) => x.node);
}

/** Was dieser Knoten (mit) freischaltet (node --prerequisite_of--> X). */
export function getUnlockedBy(db: DB, nodeId: string): { node: LexisGraphNode; edge: LexisGraphEdge }[] {
  const nodes = getNodes(db);
  return getEdges(db)
    .filter((e) => e.relation === "prerequisite_of" && e.from === nodeId)
    .map((edge) => ({ edge, node: nodes.find((n) => n.id === edge.to)! }))
    .filter((x) => x.node);
}

/** Lernpfad zum Ziel: alle (transitiven) Voraussetzungen in lernbarer
 * Reihenfolge (topologisch, Grundlagen zuerst), Ziel am Ende. */
export function getLearningPath(db: DB, targetNodeId: string): LexisGraphNode[] {
  const nodes = new Map(getNodes(db).map((n) => [n.id, n]));
  const edges = getEdges(db).filter((e) => e.relation === "prerequisite_of");
  const noetig = new Set<string>();
  const sammle = (id: string) => {
    if (noetig.has(id)) return;
    noetig.add(id);
    for (const e of edges) if (e.to === id) sammle(e.from);
  };
  sammle(targetNodeId);
  // Kahn-Topologie nur über die nötigen Knoten
  const inGrad = new Map<string, number>();
  for (const id of noetig) inGrad.set(id, 0);
  for (const e of edges) if (noetig.has(e.from) && noetig.has(e.to)) inGrad.set(e.to, (inGrad.get(e.to) ?? 0) + 1);
  const queue = [...noetig].filter((id) => (inGrad.get(id) ?? 0) === 0).sort();
  const pfad: LexisGraphNode[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    const n = nodes.get(id);
    if (n) pfad.push(n);
    for (const e of edges) {
      if (e.from !== id || !noetig.has(e.to)) continue;
      const g = (inGrad.get(e.to) ?? 1) - 1;
      inGrad.set(e.to, g);
      if (g === 0) queue.push(e.to);
    }
  }
  return pfad;
}

/** Schwache Knoten (mastery < 50), schwächste zuerst. */
export function getWeakNodes(db: DB): { node: LexisGraphNode; mastery: number }[] {
  return getNodes(db)
    .map((node) => ({ node, mastery: masteryVon(db, node) }))
    .filter((x) => x.mastery < SCHWACH_SCHWELLE)
    .sort((a, b) => a.mastery - b.mastery);
}

/** Empfohlene nächste Knoten: selbst noch nicht gemeistert, aber alle
 * HARTEN Voraussetzungen gemeistert (= „freigeschaltet"). */
export function getNextRecommendedNodes(db: DB, max = 6): { node: LexisGraphNode; mastery: number }[] {
  const out: { node: LexisGraphNode; mastery: number }[] = [];
  for (const node of getNodes(db)) {
    const m = masteryVon(db, node);
    if (m >= MEISTER_SCHWELLE) continue;
    const prereqs = getPrerequisites(db, node.id);
    const frei = prereqs.every((p) => p.edge.strength === "soft" || masteryVon(db, p.node) >= MEISTER_SCHWELLE);
    if (frei) out.push({ node, mastery: m });
  }
  return out.sort((a, b) => b.mastery - a.mastery).slice(0, max);
}
