import type { DB, LexisGraphEdge, LexisGraphNode, LexisGraphNodeTyp, LexisGraphRelation } from "../../../../database/schema";
import { MEISTER_SCHWELLE, getEdges, getNodes, masteryVon } from "./LexisGraphService";

/* ============================================================
 * 📊 Graph-Kennzahlen — rein ableitende Struktur-Auswertung des
 * Lern-Netzes (Knoten/Kanten je Typ, isolierte Knoten, Voraussetzungs-
 * Tiefe, Grundlagen/Ziele, Schlüssel-Themen). KEIN eigener Speicher,
 * keine KI. Ergänzt LexisGraphService (Lernpfad/Empfehlungen), ohne
 * dessen Abfragen zu duplizieren: hier geht es um die FORM des Netzes,
 * dort um den nächsten Lernschritt. Reine Funktionen → voll testbar.
 * ============================================================ */

export const ALLE_TYPEN: LexisGraphNodeTyp[] = [
  "konzept", "vokabel", "grammatik", "lektion", "pruefung", "thema", "faehigkeit", "lernziel",
];
export const ALLE_RELATIONEN: LexisGraphRelation[] = [
  "prerequisite_of", "related_to", "part_of", "example_of", "tests", "improves", "blocks", "unlocks",
];

/** PR #385: count each touching edge once per language, including bridges. */
export function graphStatistik(db: DB): { sprache: string; knoten: number; kanten: number; gemeistert: number }[] {
  const nodes = getNodes(db), edges = getEdges(db);
  return [...new Set(nodes.map(node => node.language))].sort().map(sprache => {
    const gruppe = nodes.filter(node => node.language === sprache);
    const ids = new Set(gruppe.map(node => node.id));
    const fertig = gruppe.filter(node => masteryVon(db, node) >= MEISTER_SCHWELLE).length;
    return { sprache, knoten: gruppe.length, kanten: edges.filter(edge => ids.has(edge.from) || ids.has(edge.to)).length,
      gemeistert: gruppe.length ? Math.round(fertig / gruppe.length * 100) : 0 };
  });
}

/** Knotenzahl je Typ (alle 8 Typen vorbelegt mit 0). */
export function zaehleTypen(nodes: LexisGraphNode[]): Record<LexisGraphNodeTyp, number> {
  const out = Object.fromEntries(ALLE_TYPEN.map((t) => [t, 0])) as Record<LexisGraphNodeTyp, number>;
  for (const n of nodes) if (n.type in out) out[n.type]++;
  return out;
}

/** Kantenzahl je Relation (alle 8 Relationen vorbelegt mit 0). */
export function zaehleRelationen(edges: LexisGraphEdge[]): Record<LexisGraphRelation, number> {
  const out = Object.fromEntries(ALLE_RELATIONEN.map((r) => [r, 0])) as Record<LexisGraphRelation, number>;
  for (const e of edges) if (e.relation in out) out[e.relation]++;
  return out;
}

/** Knoten, die von KEINER Kante (in irgendeiner Richtung/Relation) berührt
 * werden — Kandidaten zum Verknüpfen oder Aufräumen. */
export function isolierteKnoten(nodes: LexisGraphNode[], edges: LexisGraphEdge[]): LexisGraphNode[] {
  const beruehrt = new Set<string>();
  for (const e of edges) { beruehrt.add(e.from); beruehrt.add(e.to); }
  return nodes.filter((n) => !beruehrt.has(n.id));
}

/** Voraussetzungs-Tiefe je Knoten: Länge der längsten prerequisite_of-Kette,
 * die auf den Knoten führt (Wurzel = 0). Deterministisch, mit Zyklus-Schutz. */
export function knotenTiefen(nodes: LexisGraphNode[], edges: LexisGraphEdge[]): Map<string, number> {
  const eltern = new Map<string, string[]>(); // to → [from, …]
  for (const e of edges) if (e.relation === "prerequisite_of") eltern.set(e.to, [...(eltern.get(e.to) ?? []), e.from]);
  const tiefe = new Map<string, number>();
  const berechne = (id: string, stack: Set<string>): number => {
    const memo = tiefe.get(id);
    if (memo !== undefined) return memo;
    if (stack.has(id)) return 0; // Zyklus-Schutz (bei sauberem DAG unerreichbar)
    stack.add(id);
    const ps = eltern.get(id) ?? [];
    const t = ps.length ? Math.max(...ps.map((p) => berechne(p, stack))) + 1 : 0;
    stack.delete(id);
    tiefe.set(id, t);
    return t;
  };
  for (const n of nodes) berechne(n.id, new Set());
  return tiefe;
}

/** Verteilung der Knoten über die Voraussetzungs-Tiefen: out[t] = Anzahl
 * Knoten auf Tiefe t. Länge = maxTiefe + 1 (leeres Netz → [0]). */
export function tiefenVerteilung(nodes: LexisGraphNode[], edges: LexisGraphEdge[]): number[] {
  const tiefe = knotenTiefen(nodes, edges);
  const max = nodes.length ? Math.max(0, ...nodes.map((n) => tiefe.get(n.id) ?? 0)) : 0;
  const out = new Array(max + 1).fill(0) as number[];
  for (const n of nodes) out[tiefe.get(n.id) ?? 0]++;
  return out;
}

/** Grundlagen-Knoten: sind Voraussetzung für etwas (ausgehende
 * prerequisite_of-Kante), haben aber selbst keine (Einstiegspunkte). */
export function wurzelKnoten(nodes: LexisGraphNode[], edges: LexisGraphEdge[]): LexisGraphNode[] {
  const prereq = edges.filter((e) => e.relation === "prerequisite_of");
  const eingang = new Set(prereq.map((e) => e.to));
  const ausgang = new Set(prereq.map((e) => e.from));
  return nodes.filter((n) => ausgang.has(n.id) && !eingang.has(n.id));
}

/** Ziel-Knoten: setzen etwas voraus (eingehende prerequisite_of-Kante),
 * sind aber selbst für nichts Voraussetzung (Endpunkte des DAG). */
export function blattKnoten(nodes: LexisGraphNode[], edges: LexisGraphEdge[]): LexisGraphNode[] {
  const prereq = edges.filter((e) => e.relation === "prerequisite_of");
  const eingang = new Set(prereq.map((e) => e.to));
  const ausgang = new Set(prereq.map((e) => e.from));
  return nodes.filter((n) => eingang.has(n.id) && !ausgang.has(n.id));
}

/** Schlüssel-Themen: wie viele Knoten schaltet dieser Knoten (transitiv über
 * prerequisite_of) frei? Höchster Hebel zuerst — „lern das zuerst, es öffnet
 * am meisten". Ties deterministisch nach id. */
export function schluesselKnoten(
  nodes: LexisGraphNode[], edges: LexisGraphEdge[], max = 5,
): { node: LexisGraphNode; schaltetFrei: number }[] {
  const kinder = new Map<string, string[]>(); // from → [to, …]
  for (const e of edges) if (e.relation === "prerequisite_of") kinder.set(e.from, [...(kinder.get(e.from) ?? []), e.to]);
  const nachfahren = (start: string): number => {
    const gesehen = new Set<string>();
    const stack = [...(kinder.get(start) ?? [])];
    while (stack.length) {
      const id = stack.pop()!;
      if (id === start || gesehen.has(id)) continue;
      gesehen.add(id);
      for (const k of kinder.get(id) ?? []) stack.push(k);
    }
    return gesehen.size;
  };
  return nodes
    .map((node) => ({ node, schaltetFrei: nachfahren(node.id) }))
    .filter((x) => x.schaltetFrei > 0)
    .sort((a, b) => b.schaltetFrei - a.schaltetFrei || a.node.id.localeCompare(b.node.id))
    .slice(0, max);
}

export interface GraphKennzahlen {
  knoten: number;
  kanten: number;
  nachTyp: Record<LexisGraphNodeTyp, number>;
  nachRelation: Record<LexisGraphRelation, number>;
  isolierte: number;
  wurzeln: number;
  blaetter: number;
  maxTiefe: number;
  gemeistert: number;
  gemeistertProzent: number;
}

/** Gesamt-Kennzahlen des Netzes aus der DB (Mastery-Anteil über masteryVon
 * — Wort-Refs zählen mit ihrem abgeleiteten Trainingsstand). */
export function graphKennzahlen(db: DB): GraphKennzahlen {
  const nodes = getNodes(db);
  const edges = getEdges(db);
  const tiefe = knotenTiefen(nodes, edges);
  const gemeistert = nodes.filter((n) => masteryVon(db, n) >= MEISTER_SCHWELLE).length;
  return {
    knoten: nodes.length,
    kanten: edges.length,
    nachTyp: zaehleTypen(nodes),
    nachRelation: zaehleRelationen(edges),
    isolierte: isolierteKnoten(nodes, edges).length,
    wurzeln: wurzelKnoten(nodes, edges).length,
    blaetter: blattKnoten(nodes, edges).length,
    maxTiefe: nodes.length ? Math.max(0, ...nodes.map((n) => tiefe.get(n.id) ?? 0)) : 0,
    gemeistert,
    gemeistertProzent: nodes.length ? Math.round((gemeistert / nodes.length) * 100) : 0,
  };
}
