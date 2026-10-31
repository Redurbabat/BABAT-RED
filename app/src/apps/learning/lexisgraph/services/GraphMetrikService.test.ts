import { describe, it, expect, beforeEach } from "vitest";
import {
  zaehleTypen,
  zaehleRelationen,
  isolierteKnoten,
  knotenTiefen,
  tiefenVerteilung,
  wurzelKnoten,
  blattKnoten,
  schluesselKnoten,
  graphKennzahlen,
  graphStatistik,
} from "./GraphMetrikService";
import { getNodes, seedPaket, updateNode } from "./LexisGraphService";
import { SEED_NODES, SEED_EDGES } from "../data/seedKurmanci";
import { createDefaultDB } from "../../../../database/schema";
import type { LexisGraphEdge, LexisGraphNode } from "../../../../database/schema";

/* 📊 Graph-Kennzahlen — Unit-Tests der reinen Struktur-Auswertung.
 * Erwartete Werte sind aus dem Kurmancî-A1-Seed (15 Knoten, 17 Kanten:
 * 14× prerequisite_of, 1× related_to, 2× part_of) UND aus kleinen
 * handgerechneten Graphen abgeleitet. Kein localStorage/Schema-Speicher. */

const T = "2020-01-01T00:00:00.000Z";
const mkNode = (id: string, over: Partial<LexisGraphNode> = {}): LexisGraphNode => ({
  id, type: "konzept", title: id, description: "", language: "de", level: "A1",
  tags: [], mastery: 0, createdAt: T, updatedAt: T, ...over,
});

describe("Sprachbezogene Graph-Statistik", () => {
  it("zählt Brückenkanten in beiden Sprachen, interne Kanten aber nicht doppelt", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("de-a", { mastery: 80 }), mkNode("de-b", { mastery: 100 }), mkNode("ku", { language: "kurmanci", mastery: 20 })],
      [mkEdge("e1", "de-a", "de-b", "related_to", "soft"), mkEdge("e2", "de-b", "ku", "related_to", "soft")])(db);
    const before = JSON.stringify(db);
    expect(graphStatistik(db)).toEqual([{ sprache: "de", knoten: 2, kanten: 2, gemeistert: 100 }, { sprache: "kurmanci", knoten: 1, kanten: 1, gemeistert: 0 }]);
    expect(JSON.stringify(db)).toBe(before);
  });
  it("zeigt ohne echte Knoten keine erfundene Statistik", () => expect(graphStatistik(createDefaultDB())).toEqual([]));
});
const mkEdge = (
  id: string, from: string, to: string,
  relation: LexisGraphEdge["relation"] = "prerequisite_of",
  strength: "hard" | "soft" = "hard",
): LexisGraphEdge => ({ id, from, to, relation, strength, explanation: "" });

const seedId = (s: string) => "lgn_seed_" + s;
const sortIds = (ns: LexisGraphNode[]) => ns.map((n) => n.id).sort();

beforeEach(() => localStorage.clear());

/* ============================================================ */
describe("zaehleTypen / zaehleRelationen", () => {
  it("zählt die Seed-Knoten je Typ (alle 8 Typen vorbelegt)", () => {
    expect(zaehleTypen(SEED_NODES)).toEqual({
      konzept: 1, vokabel: 0, grammatik: 5, lektion: 0,
      pruefung: 0, thema: 4, faehigkeit: 2, lernziel: 3,
    });
  });

  it("zählt die Seed-Kanten je Relation (alle 8 Relationen vorbelegt)", () => {
    expect(zaehleRelationen(SEED_EDGES)).toEqual({
      prerequisite_of: 14, related_to: 1, part_of: 2, example_of: 0,
      tests: 0, improves: 0, blocks: 0, unlocks: 0,
    });
  });

  it("leere Eingaben ergeben durchgehend Nullen", () => {
    expect(zaehleTypen([])).toEqual({
      konzept: 0, vokabel: 0, grammatik: 0, lektion: 0,
      pruefung: 0, thema: 0, faehigkeit: 0, lernziel: 0,
    });
    expect(Object.values(zaehleRelationen([])).every((v) => v === 0)).toBe(true);
  });
});

/* ============================================================ */
describe("isolierteKnoten", () => {
  it("findet Knoten ohne jede Kante (jede Relation zählt)", () => {
    const nodes = [mkNode("A"), mkNode("B"), mkNode("C")];
    const edges = [mkEdge("e", "A", "B", "related_to", "soft")];
    expect(sortIds(isolierteKnoten(nodes, edges))).toEqual(["C"]);
  });

  it("im Kurmancî-Seed ist kein Knoten isoliert", () => {
    expect(isolierteKnoten(SEED_NODES, SEED_EDGES)).toEqual([]);
  });
});

/* ============================================================ */
describe("knotenTiefen / tiefenVerteilung", () => {
  it("lineare Kette A→B→C ergibt Tiefen 0/1/2", () => {
    const nodes = [mkNode("A"), mkNode("B"), mkNode("C"), mkNode("D")];
    const edges = [mkEdge("e1", "A", "B"), mkEdge("e2", "B", "C")]; // D bleibt isoliert
    const t = knotenTiefen(nodes, edges);
    expect(t.get("A")).toBe(0);
    expect(t.get("B")).toBe(1);
    expect(t.get("C")).toBe(2);
    expect(t.get("D")).toBe(0);
    // Verteilung: Tiefe0 = {A,D} = 2, Tiefe1 = {B} = 1, Tiefe2 = {C} = 1
    expect(tiefenVerteilung(nodes, edges)).toEqual([2, 1, 1]);
  });

  it("nur prerequisite_of zählt für die Tiefe — related_to/part_of nicht", () => {
    const nodes = [mkNode("A"), mkNode("B"), mkNode("C")];
    const edges = [mkEdge("e1", "A", "B"), mkEdge("e2", "B", "C", "related_to", "soft")];
    const t = knotenTiefen(nodes, edges);
    expect(t.get("A")).toBe(0);
    expect(t.get("B")).toBe(1);
    expect(t.get("C")).toBe(0); // related_to hebt die Tiefe nicht
  });

  it("Seed: längste Voraussetzungs-Kette ist 5 (alphabet…gespraech), Verteilung 7/3/2/1/1/1", () => {
    const t = knotenTiefen(SEED_NODES, SEED_EDGES);
    expect(t.get(seedId("alphabet"))).toBe(0);
    expect(t.get(seedId("aussprache"))).toBe(1);
    expect(t.get(seedId("basisvokabular"))).toBe(2);
    expect(t.get(seedId("erste_saetze"))).toBe(3);
    expect(t.get(seedId("vorstellen"))).toBe(4);
    expect(t.get(seedId("gespraech"))).toBe(5);
    expect(tiefenVerteilung(SEED_NODES, SEED_EDGES)).toEqual([7, 3, 2, 1, 1, 1]);
  });

  it("leeres Netz ergibt [0]", () => {
    expect(tiefenVerteilung([], [])).toEqual([0]);
  });
});

/* ============================================================ */
describe("wurzelKnoten / blattKnoten", () => {
  it("Seed-Grundlagen (kein Eingang, aber Ausgang): alphabet, pronomen, satzbau, fragen", () => {
    expect(sortIds(wurzelKnoten(SEED_NODES, SEED_EDGES))).toEqual(
      [seedId("alphabet"), seedId("fragen"), seedId("pronomen"), seedId("satzbau")].sort(),
    );
  });

  it("Seed-Ziel (Eingang, aber kein Ausgang): nur gespraech", () => {
    expect(sortIds(blattKnoten(SEED_NODES, SEED_EDGES))).toEqual([seedId("gespraech")]);
  });

  it("Knoten ohne prerequisite_of-Kante ist weder Wurzel noch Blatt", () => {
    // zahlen/familie/alltag hängen nur über related_to/part_of am Netz
    const wurzelIds = new Set(wurzelKnoten(SEED_NODES, SEED_EDGES).map((n) => n.id));
    const blattIds = new Set(blattKnoten(SEED_NODES, SEED_EDGES).map((n) => n.id));
    for (const s of ["zahlen", "familie", "alltag"]) {
      expect(wurzelIds.has(seedId(s))).toBe(false);
      expect(blattIds.has(seedId(s))).toBe(false);
    }
  });
});

/* ============================================================ */
describe("schluesselKnoten (transitiver Frei-schalt-Hebel)", () => {
  it("kleine Kette A→B→C: A schaltet 2 frei, B schaltet 1 frei, C nichts", () => {
    const nodes = [mkNode("A"), mkNode("B"), mkNode("C"), mkNode("D")];
    const edges = [mkEdge("e1", "A", "B"), mkEdge("e2", "B", "C")];
    const s = schluesselKnoten(nodes, edges);
    expect(s.map((x) => [x.node.id, x.schaltetFrei])).toEqual([["A", 2], ["B", 1]]);
  });

  it("Seed: alphabet hat den größten Hebel (schaltet 6 Knoten frei)", () => {
    const s = schluesselKnoten(SEED_NODES, SEED_EDGES, 5);
    expect(s.length).toBe(5);
    expect(s[0].node.id).toBe(seedId("alphabet"));
    expect(s[0].schaltetFrei).toBe(6);
    // absteigend sortiert
    for (let i = 1; i < s.length; i++) expect(s[i - 1].schaltetFrei).toBeGreaterThanOrEqual(s[i].schaltetFrei);
  });

  it("mehrfache Pfade zum selben Nachfahren werden nur einmal gezählt", () => {
    // A→B, A→C, B→D, C→D  ⇒  A schaltet {B,C,D}=3 frei (D nicht doppelt)
    const nodes = [mkNode("A"), mkNode("B"), mkNode("C"), mkNode("D")];
    const edges = [mkEdge("e1", "A", "B"), mkEdge("e2", "A", "C"), mkEdge("e3", "B", "D"), mkEdge("e4", "C", "D")];
    const s = schluesselKnoten(nodes, edges);
    expect(s[0].node.id).toBe("A");
    expect(s[0].schaltetFrei).toBe(3);
  });
});

/* ============================================================ */
describe("graphKennzahlen (aus der DB)", () => {
  it("leere DB: alles 0, gemeistertProzent 0", () => {
    const db = createDefaultDB();
    const k = graphKennzahlen(db);
    expect(k.knoten).toBe(0);
    expect(k.kanten).toBe(0);
    expect(k.maxTiefe).toBe(0);
    expect(k.gemeistertProzent).toBe(0);
  });

  it("Seed-DB: 15 Knoten, 17 Kanten, 4 Wurzeln, 1 Blatt, 0 isoliert, maxTiefe 5", () => {
    const db = createDefaultDB();
    seedPaket(SEED_NODES, SEED_EDGES)(db);
    const k = graphKennzahlen(db);
    expect(k.knoten).toBe(15);
    expect(k.kanten).toBe(17);
    expect(k.wurzeln).toBe(4);
    expect(k.blaetter).toBe(1);
    expect(k.isolierte).toBe(0);
    expect(k.maxTiefe).toBe(5);
    expect(k.gemeistert).toBe(0);
    expect(k.gemeistertProzent).toBe(0);
  });

  it("Mastery-Anteil folgt masteryVon: 3 von 15 gemeistert → 20 %", () => {
    const db = createDefaultDB();
    seedPaket(SEED_NODES, SEED_EDGES)(db);
    for (const s of ["alphabet", "aussprache", "pronomen"]) {
      updateNode(getNodes(db).find((n) => n.id === seedId(s))!.id, { mastery: 100 })(db);
    }
    const k = graphKennzahlen(db);
    expect(k.gemeistert).toBe(3);
    expect(k.gemeistertProzent).toBe(20); // round(3/15*100)
  });
});
