import type { DB, LexisGraphEdge, LexisGraphNode } from "../../../../database/schema";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { leseLexis } from "../../lexis/services/LexisService";
import { SEED_EDGES, SEED_NODES } from "../data/seedKurmanci";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { iso } from "../../../../utils/date";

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

/** LX-062: grobe Lern-Minuten je Knoten-Typ (ehrliche Schätzwerte). */
export const MINUTEN_JE_TYP: Record<LexisGraphNode["type"], number> = {
  vokabel: 3, konzept: 10, thema: 15, grammatik: 15, faehigkeit: 20, lektion: 20, lernziel: 25, pruefung: 30,
};

/** Restaufwand eines Pfads in Minuten (nur noch nicht gemeisterte Knoten). */
export function pfadMinuten(db: DB, pfad: LexisGraphNode[]): number {
  return pfad.filter((n) => masteryVon(db, n) < MEISTER_SCHWELLE).reduce((s, n) => s + MINUTEN_JE_TYP[n.type], 0);
}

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

/** PR #385: a grammar practice result can raise, never erase, existing mastery. */
export function hebeMastery(id: string, wert: number) {
  return (db: DB) => {
    if (!Number.isFinite(wert)) return;
    const n = graphInPlace(db).nodes.find(node => node.id === id);
    if (!n || n.ref?.art === "wort") return; // word mastery remains derived from SRS
    const neu = Math.min(100, Math.max(0, n.mastery ?? 0, Math.round(wert)));
    if (neu === n.mastery) return;
    n.verlauf = [...(n.verlauf ?? []), { t: jetzt(), m: neu }].slice(-5);
    n.mastery = neu; n.updatedAt = jetzt();
  };
}

export function fehlendeSchulPruefungen(db: DB): number {
  const vorhanden = new Set(getNodes(db).filter(n => n.ref?.art === "pruefung").map(n => n.ref!.refId));
  const heute = iso(new Date());
  return (db.pruefungen ?? []).filter(p => /^\d{4}-\d{2}-\d{2}/.test(p.date) && p.date.slice(0, 10) >= heute && !vorhanden.has(p.id)).length;
}
export function knotenAusSchulPruefungen() {
  return (db: DB) => {
    const heute = iso(new Date());
    for (const p of db.pruefungen ?? []) {
      if (!/^\d{4}-\d{2}-\d{2}/.test(p.date) || p.date.slice(0, 10) < heute) continue;
      const g = graphInPlace(db), id = `lgn_fach_${p.fachId}`;
      if (!g.nodes.some(n => n.id === id)) g.nodes.push({
        id, type: "thema", title: db.faecher.find(f => f.id === p.fachId)?.name ?? "Schulfach",
        description: "Verknüpfte Schulprüfungen", language: "schule", level: "—", tags: ["schule"], mastery: 0,
        createdAt: jetzt(), updatedAt: jetzt(),
      });
      verknuepfePruefung(p, id)(db);
    }
  };
}

/** Löscht den Knoten UND alle Kanten, die ihn berühren (keine Geister-Kanten).
 * LX-055: vor dem Löschen wandert alles in den Papierkorb (30 Tage Restore). */
export function deleteNode(id: string) {
  return (db: DB) => {
    const g = graphInPlace(db);
    const i = g.nodes.findIndex((x) => x.id === id);
    if (i < 0) return;
    const beruehrte = g.edges.filter((e) => e.from === id || e.to === id);
    inPapierkorb("lexisknoten", g.nodes[i].title, { node: g.nodes[i], edges: beruehrte });
    g.nodes.splice(i, 1);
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

/** LX-056: Kante nachträglich ändern (strength/explanation/relation). */
export function updateEdge(id: string, patch: Partial<Omit<LexisGraphEdge, "id" | "from" | "to">>) {
  return (db: DB) => {
    const e = graphInPlace(db).edges.find((x) => x.id === id);
    if (e) Object.assign(e, patch);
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
/** 500er #124: UI-Vorabprüfung — würde diese Voraussetzungs-Kante einen Kreis schließen? */
export function wuerdeZyklusErzeugen(db: DB, from: string, to: string): boolean {
  return erzeugtZyklus(getEdges(db), from, to);
}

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

/** Gibt den Knoten zurück, der auf diese Referenz (Wort/Grammatik/Prüfung) zeigt. */
export function refKnoten(db: DB, refId: string): LexisGraphNode | undefined {
  return getNodes(db).find((n) => n.ref?.refId === refId);
}

/** LX-013: JSON-Import {nodes, edges} — dedupliziert per id, validiert Grundfelder,
 * verwaiste/zyklische Kanten werden übersprungen. */
export function importiereGraphJson(text: string): { mutator: (db: DB) => void; anzahl: number } {
  const roh = JSON.parse(text) as { nodes?: LexisGraphNode[]; edges?: LexisGraphEdge[] };
  const nodes = (Array.isArray(roh.nodes) ? roh.nodes : [])
    .filter((n) => n && typeof n.id === "string" && typeof n.title === "string" && typeof n.type === "string")
    .slice(0, 500);
  const edges = (Array.isArray(roh.edges) ? roh.edges : [])
    .filter((e) => e && typeof e.id === "string" && typeof e.from === "string" && typeof e.to === "string" && typeof e.relation === "string")
    .slice(0, 1000);
  return {
    anzahl: nodes.length,
    mutator: (db: DB) => {
      const g = graphInPlace(db);
      const nIds = new Set(g.nodes.map((n) => n.id));
      for (const n of nodes) if (!nIds.has(n.id)) { g.nodes.push({ ...n, tags: Array.isArray(n.tags) ? [...n.tags] : [] }); nIds.add(n.id); }
      const eIds = new Set(g.edges.map((e) => e.id));
      for (const e of edges) {
        if (eIds.has(e.id) || e.from === e.to || !nIds.has(e.from) || !nIds.has(e.to)) continue;
        if (e.relation === "prerequisite_of" && erzeugtZyklus(g.edges, e.from, e.to)) continue;
        g.edges.push({ ...e });
        eIds.add(e.id);
      }
    },
  };
}

/** LX-014: Prüfung als Knoten (find-or-create über ref) + tests-Kante zum Ziel-Knoten. */
export function verknuepfePruefung(p: { id: string; titel: string; date: string }, zielId: string) {
  return (db: DB) => {
    const g = graphInPlace(db);
    let k = g.nodes.find((n) => n.ref?.art === "pruefung" && n.ref.refId === p.id);
    if (!k) {
      k = {
        id: gid("lgn"), type: "pruefung", title: p.titel, description: "Prüfung am " + p.date.slice(0, 10),
        language: "alle", level: "—", tags: ["pruefung"], mastery: 0,
        ref: { art: "pruefung", refId: p.id }, createdAt: jetzt(), updatedAt: jetzt(),
      };
      g.nodes.push(k);
    }
    if (!g.edges.some((e) => e.from === k!.id && e.to === zielId && e.relation === "tests")) {
      g.edges.push({ id: gid("lge"), from: k.id, to: zielId, relation: "tests", strength: "soft", explanation: `Prüfung „${p.titel}“ prüft dieses Thema` });
    }
  };
}

/** Seed-Paket additiv einspielen — nur Knoten/Kanten, deren IDs noch fehlen
 * (LX-029/028: mehrere Sprach-/Level-Pakete nebeneinander, idempotent). */
export function seedPaket(nodes: LexisGraphNode[], edges: LexisGraphEdge[]) {
  return (db: DB) => {
    const g = graphInPlace(db);
    const ids = new Set(g.nodes.map((n) => n.id));
    for (const n of nodes) if (!ids.has(n.id)) { g.nodes.push({ ...n, tags: [...n.tags] }); ids.add(n.id); }
    const eIds = new Set(g.edges.map((e) => e.id));
    for (const e of edges) {
      if (eIds.has(e.id) || !ids.has(e.from) || !ids.has(e.to)) continue;
      if (e.relation === "prerequisite_of" && erzeugtZyklus(g.edges, e.from, e.to)) continue;
      g.edges.push({ ...e });
      eIds.add(e.id);
    }
  };
}

/** Start-DAG Kurmancî A1 einspielen — idempotent (nur wenn der Graph leer ist). */
export function seedGraph() {
  return (db: DB) => {
    const g = graphInPlace(db);
    if (g.nodes.length > 0) return;
    seedPaket(SEED_NODES, SEED_EDGES)(db);
  };
}

/** LX-026: related_to-Kandidaten aus gemeinsamen Tags (gleiche Sprache),
 * ohne bestehende Kante in irgendeiner Richtung. Rein deterministisch. */
export function kantenVorschlaege(db: DB, max = 5): { von: LexisGraphNode; zu: LexisGraphNode; grund: string }[] {
  const nodes = getNodes(db);
  const edges = getEdges(db);
  const verbunden = new Set(edges.flatMap((e) => [e.from + ">" + e.to, e.to + ">" + e.from]));
  const out: { von: LexisGraphNode; zu: LexisGraphNode; grund: string }[] = [];
  for (let i = 0; i < nodes.length && out.length < max; i++) {
    for (let j = i + 1; j < nodes.length && out.length < max; j++) {
      const a = nodes[i], b = nodes[j];
      if (a.language !== b.language || verbunden.has(a.id + ">" + b.id)) continue;
      const tag = a.tags.find((t) => b.tags.includes(t));
      if (tag) out.push({ von: a, zu: b, grund: `Gemeinsames Thema „${tag}“` });
    }
  }
  return out;
}

/** LX-035: gelesenen Text als Lektion verbuchen + improves-Kanten auf die
 * Wortschatz-Ziele der Sprache (Lesen festigt Vokabular). */
export function verbucheLesung(titel: string, sprache: string) {
  return (db: DB) => {
    const g = graphInPlace(db);
    let k = g.nodes.find((n) => n.type === "lektion" && n.title === titel);
    if (!k) {
      k = { id: gid("lgn"), type: "lektion", title: titel, description: "Im RED Reader gelesen.",
        language: sprache, level: "—", tags: ["lesen"], mastery: 100, createdAt: jetzt(), updatedAt: jetzt() };
      g.nodes.push(k);
    } else { k.mastery = 100; k.updatedAt = jetzt(); }
    for (const ziel of g.nodes.filter((n) => n.language === sprache && n.tags.includes("wortschatz"))) {
      if (!g.edges.some((e) => e.from === k!.id && e.to === ziel.id)) {
        g.edges.push({ id: gid("lge"), from: k.id, to: ziel.id, relation: "improves", strength: "soft", explanation: "Lesen festigt den Wortschatz" });
      }
    }
  };
}

/** LX-059: sanfter Mastery-Verfall — Nicht-Ref-Knoten, die >30 Tage nicht
 * angefasst wurden, verlieren 10 Punkte (updatedAt wird gestempelt, damit
 * der Verfall höchstens 1×/30 Tage greift). Gibt es Kandidaten? → hatVerfall. */
export function hatVerfallKandidaten(db: DB, stichtag = Date.now()): boolean {
  return getNodes(db).some((n) => !n.ref && (n.mastery ?? 0) > 0 && stichtag - new Date(n.updatedAt).getTime() > 30 * 86_400_000);
}
export function wendeVerfallAn(stichtag = Date.now()) {
  return (db: DB) => {
    const g = graphInPlace(db);
    for (const n of g.nodes) {
      if (n.ref || !(n.mastery > 0)) continue;
      if (stichtag - new Date(n.updatedAt).getTime() > 30 * 86_400_000) {
        n.mastery = Math.max(0, n.mastery - 10);
        n.updatedAt = new Date(stichtag).toISOString();
      }
    }
  };
}

/* — LX-077: Graph-Snapshots (geräte-lokal, Cap 3 — Muster Notiz-Versionen) — */
const SNAP_KEY = "redOs.lexisGraphVersionen";
export function sichereGraphSnapshot(db: DB, grund: string) {
  try {
    const alle = JSON.parse(localStorage.getItem(SNAP_KEY) ?? "[]") as { zeit: string; grund: string; nodes: LexisGraphNode[]; edges: LexisGraphEdge[] }[];
    alle.unshift({ zeit: new Date().toISOString(), grund, nodes: getNodes(db), edges: getEdges(db) });
    localStorage.setItem(SNAP_KEY, JSON.stringify(alle.slice(0, 3)));
  } catch { /* voll/gesperrt — Snapshot ist Komfort, kein Muss */ }
}
export function letzterGraphSnapshot(): { zeit: string; grund: string; nodes: LexisGraphNode[]; edges: LexisGraphEdge[] } | null {
  try { return (JSON.parse(localStorage.getItem(SNAP_KEY) ?? "[]") as ReturnType<typeof letzterGraphSnapshot>[])[0] ?? null; } catch { return null; }
}
export function stelleGraphSnapshotWieder(snap: { nodes: LexisGraphNode[]; edges: LexisGraphEdge[] }) {
  return (db: DB) => {
    const g = graphInPlace(db);
    g.nodes.splice(0, g.nodes.length, ...snap.nodes);
    g.edges.splice(0, g.edges.length, ...snap.edges);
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
