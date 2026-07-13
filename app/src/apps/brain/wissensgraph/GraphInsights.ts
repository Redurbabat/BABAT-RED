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
  };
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
