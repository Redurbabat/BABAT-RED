import type { UniKante, UniKnoten, UniTyp } from "./UniversumGraph";

export type GraphHealth = "excellent" | "good" | "developing" | "fragile";

export type HubInsight = {
  id: string;
  title: string;
  color: string;
  nodes: number;
  connections: number;
  share: number;
};

export type GraphInsights = {
  score: number;
  health: GraphHealth;
  density: number;
  averageDegree: number;
  crossSpace: number;
  crossSpaceShare: number;
  orphans: number;
  ghosts: number;
  favorites: number;
  edgeMix: Record<UniKante["art"], number>;
  hubs: HubInsight[];
  topNodes: UniKnoten[];
  opportunities: string[];
  components: number;
  largestComponent: number;
  fragmentation: number;
  articulationNodes: UniKnoten[];
  recentNodes: UniKnoten[];
  bridgeSuggestions: BridgeSuggestion[];
};

export type BridgeSuggestion = {
  id: string;
  from: HubInsight;
  to: HubInsight;
  strength: number;
  label: string;
};

const HEALTH_LABEL: Record<GraphHealth, string> = {
  excellent: "Sehr stark",
  good: "Gut verbunden",
  developing: "Im Aufbau",
  fragile: "Noch fragil",
};

export function graphHealthLabel(health: GraphHealth): string {
  return HEALTH_LABEL[health];
}

export function analyzeGraph(nodes: UniKnoten[], edges: UniKante[]): GraphInsights {
  const dataNodes = nodes.filter((node) => node.typ !== "zentrum" && node.typ !== "hub");
  const hubs = nodes.filter((node) => node.typ === "hub");
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const edgeMix: Record<UniKante["art"], number> = { struktur: 0, link: 0, tag: 0 };
  let crossSpace = 0;

  for (const edge of edges) {
    edgeMix[edge.art] += 1;
    const from = byId.get(edge.von);
    const to = byId.get(edge.zu);
    if (from && to && from.hub !== to.hub && from.typ !== "zentrum" && to.typ !== "zentrum") crossSpace += 1;
  }

  const possibleEdges = dataNodes.length > 1 ? (dataNodes.length * (dataNodes.length - 1)) / 2 : 1;
  const meaningfulEdges = edgeMix.link + edgeMix.tag;
  const density = Math.min(100, (meaningfulEdges / possibleEdges) * 100);
  const averageDegree = dataNodes.length ? dataNodes.reduce((sum, node) => sum + node.grad, 0) / dataNodes.length : 0;
  const orphans = dataNodes.filter((node) => node.typ === "notiz" && node.grad <= 1).length;
  const ghosts = dataNodes.filter((node) => node.typ === "ghost").length;
  const favorites = dataNodes.filter((node) => node.favorit).length;
  const linkedShare = dataNodes.length ? 1 - orphans / dataNodes.length : 0;
  const crossSpaceShare = meaningfulEdges ? (crossSpace / meaningfulEdges) * 100 : 0;
  const score = Math.round(Math.max(0, Math.min(100,
    linkedShare * 48 + Math.min(1, averageDegree / 6) * 27 + Math.min(1, crossSpaceShare / 18) * 15 + Math.min(1, density / 4) * 10,
  )));
  const health: GraphHealth = score >= 82 ? "excellent" : score >= 62 ? "good" : score >= 38 ? "developing" : "fragile";

  const hubInsights = hubs.map((hub) => {
    const hubNodes = dataNodes.filter((node) => node.hub === hub.id);
    const ids = new Set([hub.id, ...hubNodes.map((node) => node.id)]);
    const connections = edges.filter((edge) => ids.has(edge.von) || ids.has(edge.zu)).length;
    return {
      id: hub.id,
      title: hub.titel,
      color: hub.farbe,
      nodes: hubNodes.length,
      connections,
      share: dataNodes.length ? Math.round((hubNodes.length / dataNodes.length) * 100) : 0,
    };
  }).sort((a, b) => b.nodes - a.nodes);

  const dataIds = new Set(dataNodes.map((node) => node.id));
  const meaningful = edges.filter((edge) => edge.art !== "struktur" && dataIds.has(edge.von) && dataIds.has(edge.zu));
  const adjacency = new Map<string, Set<string>>(dataNodes.map((node) => [node.id, new Set()]));
  meaningful.forEach((edge) => {
    adjacency.get(edge.von)?.add(edge.zu);
    adjacency.get(edge.zu)?.add(edge.von);
  });
  const componentSizes: number[] = [];
  const componentSeen = new Set<string>();
  for (const node of dataNodes) {
    if (componentSeen.has(node.id)) continue;
    let size = 0;
    const queue = [node.id];
    componentSeen.add(node.id);
    while (queue.length) {
      const current = queue.shift()!;
      size += 1;
      adjacency.get(current)?.forEach((next) => {
        if (!componentSeen.has(next)) { componentSeen.add(next); queue.push(next); }
      });
    }
    componentSizes.push(size);
  }
  const largestComponent = Math.max(0, ...componentSizes);
  const fragmentation = dataNodes.length ? Math.round((1 - largestComponent / dataNodes.length) * 100) : 0;

  const articulationIds = findArticulationPoints(adjacency);
  const articulationNodes = dataNodes
    .filter((node) => articulationIds.has(node.id))
    .sort((a, b) => b.grad - a.grad)
    .slice(0, 5);

  const recentNodes = dataNodes
    .filter((node) => node.zeit && Number.isFinite(Date.parse(node.zeit)))
    .sort((a, b) => Date.parse(b.zeit!) - Date.parse(a.zeit!))
    .slice(0, 5);

  const pairCounts = new Map<string, number>();
  for (const edge of edges) {
    if (edge.art === "struktur") continue;
    const from = byId.get(edge.von), to = byId.get(edge.zu);
    if (!from || !to || from.hub === to.hub) continue;
    const key = [from.hub, to.hub].sort().join("|");
    pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
  }
  const bridgeSuggestions: BridgeSuggestion[] = [];
  for (let i = 0; i < hubInsights.length; i++) {
    for (let j = i + 1; j < hubInsights.length; j++) {
      const from = hubInsights[i], to = hubInsights[j];
      if (!from.nodes || !to.nodes) continue;
      const existing = pairCounts.get([from.id, to.id].sort().join("|")) ?? 0;
      const capacity = Math.max(1, Math.min(from.nodes, to.nodes));
      const strength = Math.max(0, Math.round(100 - (existing / capacity) * 100));
      bridgeSuggestions.push({
        id: `${from.id}-${to.id}`,
        from,
        to,
        strength,
        label: existing ? `${existing} Brücken vorhanden, weitere Themen möglich` : "Noch keine direkte Wissensbrücke",
      });
    }
  }
  bridgeSuggestions.sort((a, b) => b.strength - a.strength || (b.from.nodes + b.to.nodes) - (a.from.nodes + a.to.nodes));

  const opportunities: string[] = [];
  if (orphans) opportunities.push(`${orphans} Notizen warten auf eine echte Querverbindung.`);
  if (ghosts) opportunities.push(`${ghosts} offene Begriffe können zu vollständigen Notizen werden.`);
  if (crossSpaceShare < 10) opportunities.push("Mehr Links zwischen Brain, Learning, Projekten und Health erhöhen den Kontext.");
  if (!favorites) opportunities.push("Markiere zentrale Notizen als Favoriten, damit dein Kernwissen sichtbar bleibt.");
  if (!opportunities.length) opportunities.push("Dein Wissensnetz ist stabil. Vertiefe jetzt die stärksten Themen-Cluster.");

  return {
    score,
    health,
    density,
    averageDegree,
    crossSpace,
    crossSpaceShare,
    orphans,
    ghosts,
    favorites,
    edgeMix,
    hubs: hubInsights,
    topNodes: [...dataNodes].sort((a, b) => b.grad - a.grad).slice(0, 5),
    opportunities: opportunities.slice(0, 3),
    components: componentSizes.length,
    largestComponent,
    fragmentation,
    articulationNodes,
    recentNodes,
    bridgeSuggestions: bridgeSuggestions.slice(0, 4),
  };
}

function findArticulationPoints(adjacency: Map<string, Set<string>>): Set<string> {
  const visited = new Set<string>();
  const discovery = new Map<string, number>();
  const low = new Map<string, number>();
  const parent = new Map<string, string>();
  const result = new Set<string>();
  let time = 0;

  const visit = (id: string) => {
    visited.add(id);
    discovery.set(id, ++time);
    low.set(id, time);
    let children = 0;
    for (const next of adjacency.get(id) ?? []) {
      if (!visited.has(next)) {
        children += 1;
        parent.set(next, id);
        visit(next);
        low.set(id, Math.min(low.get(id)!, low.get(next)!));
        if (!parent.has(id) && children > 1) result.add(id);
        if (parent.has(id) && low.get(next)! >= discovery.get(id)!) result.add(id);
      } else if (parent.get(id) !== next) {
        low.set(id, Math.min(low.get(id)!, discovery.get(next)!));
      }
    }
  };

  adjacency.forEach((_, id) => { if (!visited.has(id)) visit(id); });
  return result;
}

export const RELATION_LABEL: Record<UniKante["art"], string> = {
  struktur: "System",
  link: "Wikilinks",
  tag: "Themen",
};

export const TYPE_SHORT_LABEL: Partial<Record<UniTyp, string>> = {
  notiz: "Notizen",
  ghost: "Offen",
  tag: "Tags",
  ziel: "Ziele",
  fach: "Fächer",
  gewohnheit: "Routinen",
  dokument: "Dokumente",
};
