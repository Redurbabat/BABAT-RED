import { describe, it, expect, beforeEach } from "vitest";
import {
  getNodes,
  getEdges,
  seedGraph,
  seedPaket,
  addNode,
  updateNode,
  deleteNode,
  addEdge,
  updateEdge,
  masteryVon,
  wuerdeZyklusErzeugen,
  getPrerequisites,
  getUnlockedBy,
  getLearningPath,
  getWeakNodes,
  getNextRecommendedNodes,
  pfadMinuten,
  kantenVorschlaege,
  hatVerfallKandidaten,
  wendeVerfallAn,
} from "./LexisGraphService";
import { SEED_NODES, SEED_EDGES } from "../data/seedKurmanci";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, LexisGraphNode, LexisGraphEdge, LexisWort } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";
import { lesePapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";

/* 🕸 RED Lexis Graph Engine — Unit-Tests der reinen/deterministischen Funktionen.
 * Alle Mutatoren auf einer frischen createDefaultDB() (redOs.lexisGraph self-heal
 * via ros()). Erwartete Werte sind aus dem Quellcode abgeleitet:
 *   - masteryVon: Wort-Ref → min(100, srsWdh*33 + (srsWdh?1:0)); sonst clamp(0..100).
 *   - MEISTER_SCHWELLE 80, SCHWACH_SCHWELLE 50.
 *   - getLearningPath: Kahn-Topologie über prerequisite_of, Ziel zuletzt.
 * localStorage (Papierkorb/Snapshots) liefert happy-dom; vor jedem Test geleert. */

const T = "2020-01-01T00:00:00.000Z"; // fester, vergangener Seed-Zeitstempel

function mkNode(id: string, over: Partial<LexisGraphNode> = {}): LexisGraphNode {
  return {
    id, type: "konzept", title: id, description: "", language: "de", level: "A1",
    tags: [], mastery: 0, createdAt: T, updatedAt: T, ...over,
  };
}

function mkEdge(
  id: string, from: string, to: string,
  relation: LexisGraphEdge["relation"] = "prerequisite_of",
  strength: "hard" | "soft" = "hard",
): LexisGraphEdge {
  return { id, from, to, relation, strength, explanation: "" };
}

function mkWort(id: string, srsWdh?: number): LexisWort {
  return {
    id, wort: id, uebers: id, art: "substantiv", niveau: "A1", thema: "t",
    bsp: "", bspUebers: "", favorit: false, notiz: "", quelle: "eigen", srsWdh,
  };
}

/** Installiert Lexis-Wörter (für die abgeleitete Wort-Ref-Mastery). */
function setLexisWoerter(db: DB, woerter: LexisWort[]) {
  const r = ros(db);
  r.lexis = {
    aktiv: "kurmanci",
    tagesziel: 10,
    sprachen: {
      kurmanci: { code: "kurmanci", woerter, streak: 0, letzterLerntag: "", xp: 0, alphabetGelernt: [] },
    },
  };
}

const seedId = (s: string) => "lgn_seed_" + s;

/** Für jede prerequisite_of-Kante innerhalb des Pfads: Voraussetzung steht vorher. */
function pruefeTopologie(pfad: LexisGraphNode[], edges: LexisGraphEdge[]) {
  const idx = new Map(pfad.map((n, i) => [n.id, i]));
  for (const e of edges) {
    if (e.relation !== "prerequisite_of") continue;
    if (idx.has(e.from) && idx.has(e.to)) {
      expect(idx.get(e.from)!).toBeLessThan(idx.get(e.to)!);
    }
  }
}

beforeEach(() => localStorage.clear());

/* ============================================================ */
describe("Seed (seedGraph / seedPaket)", () => {
  it("spielt den vollständigen Kurmancî-A1-DAG ein — keine Kante wird verworfen", () => {
    const db = createDefaultDB();
    seedGraph()(db);
    expect(getNodes(db).length).toBe(SEED_NODES.length); // 15 Knoten
    expect(getEdges(db).length).toBe(SEED_EDGES.length); // 17 Kanten → sauberer DAG
  });

  it("ist idempotent: zweites Laden fügt nichts hinzu", () => {
    const db = createDefaultDB();
    seedGraph()(db);
    const n1 = getNodes(db).length;
    const e1 = getEdges(db).length;
    seedGraph()(db); // Guard: nodes.length > 0 → no-op
    seedPaket(SEED_NODES, SEED_EDGES)(db); // gleiche IDs → alle übersprungen
    expect(getNodes(db).length).toBe(n1);
    expect(getEdges(db).length).toBe(e1);
  });

  it("frische DB hat einen leeren Graph", () => {
    const db = createDefaultDB();
    expect(getNodes(db)).toEqual([]);
    expect(getEdges(db)).toEqual([]);
  });
});

/* ============================================================ */
describe("masteryVon", () => {
  it("klemmt die gespeicherte Mastery von Nicht-Ref-Knoten auf 0..100", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("hi", { mastery: 150 }), mkNode("lo", { mastery: -5 }), mkNode("mid", { mastery: 42 })], [])(db);
    const byId = (id: string) => getNodes(db).find((n) => n.id === id)!;
    expect(masteryVon(db, byId("hi"))).toBe(100);
    expect(masteryVon(db, byId("lo"))).toBe(0);
    expect(masteryVon(db, byId("mid"))).toBe(42);
  });

  it("leitet Wort-Ref-Mastery aus srsWdh ab und ignoriert das gespeicherte mastery-Feld", () => {
    const db = createDefaultDB();
    seedPaket([
      mkNode("rn_strong", { ref: { art: "wort", refId: "ws" }, mastery: 0 }),  // srsWdh 3 → 100
      mkNode("rn_weak", { ref: { art: "wort", refId: "ww" }, mastery: 0 }),    // srsWdh 1 → 34
      mkNode("rn_mid", { ref: { art: "wort", refId: "wm" }, mastery: 0 }),     // srsWdh 2 → 67
      mkNode("rn_zero", { ref: { art: "wort", refId: "wz" }, mastery: 99 }),   // srsWdh 0 → 0
      mkNode("rn_missing", { ref: { art: "wort", refId: "nope" }, mastery: 99 }), // Wort fehlt → 0
    ], [])(db);
    setLexisWoerter(db, [mkWort("ws", 3), mkWort("ww", 1), mkWort("wm", 2), mkWort("wz", 0)]);
    const byId = (id: string) => getNodes(db).find((n) => n.id === id)!;
    expect(masteryVon(db, byId("rn_strong"))).toBe(100);
    expect(masteryVon(db, byId("rn_weak"))).toBe(34);
    expect(masteryVon(db, byId("rn_mid"))).toBe(67);
    expect(masteryVon(db, byId("rn_zero"))).toBe(0);
    expect(masteryVon(db, byId("rn_missing"))).toBe(0);
  });
});

/* ============================================================ */
describe("getLearningPath (Kahn-Topologie)", () => {
  it("linearer Prereq-Pfad A→B→C ergibt exakt [A, B, C]", () => {
    const db = createDefaultDB();
    seedPaket(
      [mkNode("A"), mkNode("B"), mkNode("C")],
      [mkEdge("eab", "A", "B"), mkEdge("ebc", "B", "C")],
    )(db);
    const pfad = getLearningPath(db, "C").map((n) => n.id);
    expect(pfad).toEqual(["A", "B", "C"]);
  });

  it("sammelt alle transitiven Voraussetzungen, Ziel steht am Ende, Reihenfolge respektiert prerequisite_of", () => {
    const db = createDefaultDB();
    seedGraph()(db);
    const pfad = getLearningPath(db, seedId("gespraech"));
    // gespraech braucht 12 der 15 Seed-Knoten (nicht: zahlen, familie, alltag)
    expect(pfad.length).toBe(12);
    expect(pfad[pfad.length - 1].id).toBe(seedId("gespraech"));
    const ids = new Set(pfad.map((n) => n.id));
    expect(ids.has(seedId("zahlen"))).toBe(false);
    expect(ids.has(seedId("familie"))).toBe(false);
    expect(ids.has(seedId("alltag"))).toBe(false);
    // topologische Invariante über ALLE prerequisite_of-Kanten des Pfads
    pruefeTopologie(pfad, getEdges(db));
    // exemplarische harte Reihenfolgen
    const pos = (s: string) => pfad.findIndex((n) => n.id === seedId(s));
    expect(pos("alphabet")).toBeLessThan(pos("aussprache"));
    expect(pos("alphabet")).toBeLessThan(pos("basisvokabular"));
    expect(pos("pronomen")).toBeLessThan(pos("verb_bun"));
    expect(pos("erste_saetze")).toBeLessThan(pos("vorstellen"));
    expect(pos("vorstellen")).toBeLessThan(pos("gespraech"));
    expect(pos("fragen")).toBeLessThan(pos("gespraech"));
  });

  it("getPrerequisites liefert die direkten harten/weichen Voraussetzungen", () => {
    const db = createDefaultDB();
    seedGraph()(db);
    const preAussprache = getPrerequisites(db, seedId("aussprache"));
    expect(preAussprache.map((p) => p.node.id)).toEqual([seedId("alphabet")]);
    expect(preAussprache[0].edge.strength).toBe("hard");
    // basisvokabular hat eine harte (alphabet) und eine weiche (aussprache) Voraussetzung
    const preBasis = getPrerequisites(db, seedId("basisvokabular")).map((p) => p.node.id).sort();
    expect(preBasis).toEqual([seedId("alphabet"), seedId("aussprache")].sort());
  });
});

/* ============================================================ */
describe("getWeakNodes & getNextRecommendedNodes", () => {
  it("getWeakNodes: mastery < 50, schwächste zuerst (Plain-Mastery)", () => {
    const db = createDefaultDB();
    seedPaket([
      mkNode("base", { mastery: 90 }),
      mkNode("mid", { mastery: 20 }),
      mkNode("top", { mastery: 0 }),
      mkNode("soft", { mastery: 10 }),
      mkNode("done", { mastery: 85 }),
    ], [])(db);
    const schwach = getWeakNodes(db);
    expect(schwach.map((x) => x.node.id)).toEqual(["top", "soft", "mid"]);
    expect(schwach.map((x) => x.mastery)).toEqual([0, 10, 20]);
  });

  it("getNextRecommendedNodes: freigeschaltet wenn HARTE Voraussetzungen gemeistert; weiche blocken nie", () => {
    const db = createDefaultDB();
    seedPaket(
      [
        mkNode("base", { mastery: 90 }),  // gemeistert → nicht empfohlen, aber schaltet frei
        mkNode("mid", { mastery: 20 }),
        mkNode("top", { mastery: 0 }),
        mkNode("soft", { mastery: 10 }),
        mkNode("done", { mastery: 85 }),  // gemeistert → nicht empfohlen
      ],
      [
        mkEdge("e_bm", "base", "mid", "prerequisite_of", "hard"), // base(90)≥80 → mid frei
        mkEdge("e_mt", "mid", "top", "prerequisite_of", "hard"),  // mid(20)<80 → top gesperrt
        mkEdge("e_ms", "mid", "soft", "prerequisite_of", "soft"), // weich → soft frei
      ],
    )(db);
    const empf = getNextRecommendedNodes(db);
    // nach Mastery absteigend: mid(20) vor soft(10); top gesperrt; base/done gemeistert
    expect(empf.map((x) => x.node.id)).toEqual(["mid", "soft"]);
    expect(empf.every((x) => x.node.id !== "top")).toBe(true);
    expect(empf.every((x) => x.node.id !== "base" && x.node.id !== "done")).toBe(true);
  });

  it("Ableitung wirkt auf beide Abfragen: Wort-Ref-Mastery statt gespeichertem Feld", () => {
    const db = createDefaultDB();
    seedPaket([
      mkNode("rn_strong", { ref: { art: "wort", refId: "ws" }, mastery: 0 }),  // → 100
      mkNode("rn_weak", { ref: { art: "wort", refId: "ww" }, mastery: 0 }),    // → 34
      mkNode("rn_mid", { ref: { art: "wort", refId: "wm" }, mastery: 0 }),     // → 67
      mkNode("rn_missing", { ref: { art: "wort", refId: "nope" }, mastery: 99 }), // → 0
      mkNode("plain_high", { mastery: 90 }),
    ], [])(db);
    setLexisWoerter(db, [mkWort("ws", 3), mkWort("ww", 1), mkWort("wm", 2)]);
    // schwach (<50) = nur die abgeleitet niedrigen; aufsteigend
    expect(getWeakNodes(db).map((x) => x.node.id)).toEqual(["rn_missing", "rn_weak"]);
    // empfohlen (<80, keine Kanten → alle frei), absteigend nach abgeleiteter Mastery
    expect(getNextRecommendedNodes(db).map((x) => x.node.id)).toEqual(["rn_mid", "rn_weak", "rn_missing"]);
  });
});

/* ============================================================ */
describe("CRUD-Mutatoren", () => {
  it("addNode hängt einen Knoten mit generierter ID und Zeitstempeln an", () => {
    const db = createDefaultDB();
    addNode({ type: "vokabel", title: "Neu", description: "", language: "de", level: "A1", tags: ["t"], mastery: 0 })(db);
    const n = getNodes(db).find((x) => x.title === "Neu");
    expect(n).toBeDefined();
    expect(n!.id).toMatch(/^lgn_/);
    expect(n!.createdAt).toBeTruthy();
    expect(n!.updatedAt).toBeTruthy();
  });

  it("updateNode patcht Felder, stempelt updatedAt und ist bei fehlender ID ein No-op", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("u1", { title: "Alt", mastery: 0 })], [])(db);
    updateNode("u1", { mastery: 55, title: "Neu" })(db);
    const n = getNodes(db).find((x) => x.id === "u1")!;
    expect(n.mastery).toBe(55);
    expect(n.title).toBe("Neu");
    expect(n.updatedAt).not.toBe(T);
    expect(() => updateNode("gibtsnicht", { mastery: 1 })(db)).not.toThrow();
  });

  it("updateEdge ändert strength/explanation, lässt from/to unberührt", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("a"), mkNode("b")], [mkEdge("ee", "a", "b", "related_to", "hard")])(db);
    updateEdge("ee", { strength: "soft", explanation: "neu" })(db);
    const e = getEdges(db).find((x) => x.id === "ee")!;
    expect(e.strength).toBe("soft");
    expect(e.explanation).toBe("neu");
    expect(e.from).toBe("a");
    expect(e.to).toBe("b");
  });

  it("deleteNode entfernt Knoten + berührende Kanten und legt ihn in den Papierkorb", () => {
    const db = createDefaultDB();
    seedPaket(
      [mkNode("n1", { title: "Knoten Eins" }), mkNode("n2")],
      [mkEdge("e1", "n1", "n2", "related_to", "soft")],
    )(db);
    deleteNode("n1")(db);
    expect(getNodes(db).some((n) => n.id === "n1")).toBe(false);
    expect(getNodes(db).some((n) => n.id === "n2")).toBe(true);
    expect(getEdges(db).length).toBe(0); // Geister-Kante mitgelöscht
    const korb = lesePapierkorb();
    expect(korb[0].typ).toBe("lexisknoten");
    expect(korb[0].titel).toBe("Knoten Eins");
    // fehlende ID → No-op
    const before = getNodes(db).length;
    deleteNode("gibtsnicht")(db);
    expect(getNodes(db).length).toBe(before);
  });

  it("addEdge weist Selbst-Kanten und Duplikate (from/to/relation) ab", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("X"), mkNode("Y")], [])(db);
    addEdge({ from: "X", to: "X", relation: "related_to", strength: "soft", explanation: "" })(db);
    expect(getEdges(db).length).toBe(0); // Selbst-Kante ignoriert
    addEdge({ from: "X", to: "Y", relation: "related_to", strength: "soft", explanation: "" })(db);
    addEdge({ from: "X", to: "Y", relation: "related_to", strength: "soft", explanation: "" })(db);
    expect(getEdges(db).length).toBe(1); // Duplikat ignoriert
    addEdge({ from: "X", to: "Y", relation: "part_of", strength: "hard", explanation: "" })(db);
    expect(getEdges(db).length).toBe(2); // gleiche from/to, andere relation → erlaubt
  });
});

/* ============================================================ */
describe("Zyklus-Schutz (prerequisite_of)", () => {
  it("weist eine prerequisite_of-Kante ab, die einen Kreis schließen würde", () => {
    const db = createDefaultDB();
    seedPaket(
      [mkNode("A"), mkNode("B"), mkNode("C")],
      [mkEdge("eab", "A", "B"), mkEdge("ebc", "B", "C")], // A→B→C
    )(db);
    expect(getEdges(db).length).toBe(2);
    expect(wuerdeZyklusErzeugen(db, "C", "A")).toBe(true);  // C→A schlösse den Kreis
    expect(wuerdeZyklusErzeugen(db, "A", "C")).toBe(false); // A→C ist nur eine Abkürzung
    addEdge({ from: "C", to: "A", relation: "prerequisite_of", strength: "hard", explanation: "" })(db);
    expect(getEdges(db).length).toBe(2); // abgewiesen
    expect(getEdges(db).some((e) => e.from === "C" && e.to === "A")).toBe(false);
  });

  it("nimmt eine nicht-zyklische prerequisite_of-Kante an", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("A"), mkNode("B"), mkNode("C")], [mkEdge("eab", "A", "B"), mkEdge("ebc", "B", "C")])(db);
    addEdge({ from: "A", to: "C", relation: "prerequisite_of", strength: "soft", explanation: "" })(db);
    expect(getEdges(db).length).toBe(3);
    expect(getEdges(db).some((e) => e.from === "A" && e.to === "C")).toBe(true);
  });

  it("der Zyklus-Schutz greift NUR bei prerequisite_of — andere Relationen dürfen 'rückwärts' zeigen", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("A"), mkNode("B")], [mkEdge("eab", "A", "B")])(db); // A prereq B
    addEdge({ from: "B", to: "A", relation: "related_to", strength: "soft", explanation: "" })(db);
    expect(getEdges(db).length).toBe(2); // related_to B→A ist erlaubt
  });
});

/* ============================================================ */
describe("pfadMinuten (Restaufwand-Schätzung)", () => {
  it("leerer Pfad ergibt 0 Minuten", () => {
    const db = createDefaultDB();
    expect(pfadMinuten(db, [])).toBe(0);
  });

  it("summiert nur nicht-gemeisterte Knoten nach Typ-Gewicht (gemeisterte fallen raus)", () => {
    const db = createDefaultDB();
    // konzept 10 + vokabel 3 + grammatik 15; der gemeisterte konzept zählt nicht
    const pfad = [
      mkNode("k1", { type: "konzept", mastery: 0 }),
      mkNode("v1", { type: "vokabel", mastery: 20 }),
      mkNode("g1", { type: "grammatik", mastery: 60 }),
      mkNode("fertig", { type: "lernziel", mastery: 100 }), // ≥80 → ausgeblendet
    ];
    expect(pfadMinuten(db, pfad)).toBe(10 + 3 + 15);
  });

  it("ein vollständig gemeisterter Pfad kostet 0 Minuten", () => {
    const db = createDefaultDB();
    const pfad = [mkNode("a", { mastery: 80 }), mkNode("b", { mastery: 100 })];
    expect(pfadMinuten(db, pfad)).toBe(0);
  });
});

/* ============================================================ */
describe("kantenVorschlaege (deterministisch, aus gemeinsamen Tags)", () => {
  it("schlägt nur gleichsprachige Paare mit gemeinsamem Tag vor", () => {
    const db = createDefaultDB();
    seedPaket([
      mkNode("de1", { language: "de", tags: ["gruss"] }),
      mkNode("de2", { language: "de", tags: ["gruss", "extra"] }),
      mkNode("en1", { language: "en", tags: ["gruss"] }), // andere Sprache → kein Vorschlag
      mkNode("de3", { language: "de", tags: ["allein"] }), // kein geteilter Tag
    ], [])(db);
    const v = kantenVorschlaege(db);
    expect(v.length).toBe(1);
    expect([v[0].von.id, v[0].zu.id].sort()).toEqual(["de1", "de2"]);
    expect(v[0].grund).toContain("gruss");
  });

  it("schließt bereits (in beliebiger Richtung) verbundene Paare aus", () => {
    const db = createDefaultDB();
    seedPaket(
      [mkNode("a", { language: "de", tags: ["t"] }), mkNode("b", { language: "de", tags: ["t"] })],
      [mkEdge("e", "b", "a", "related_to", "soft")], // b↔a schon verbunden
    )(db);
    expect(kantenVorschlaege(db)).toEqual([]);
  });

  it("respektiert das max-Limit", () => {
    const db = createDefaultDB();
    seedPaket([
      mkNode("a", { language: "de", tags: ["t"] }),
      mkNode("b", { language: "de", tags: ["t"] }),
      mkNode("c", { language: "de", tags: ["t"] }),
    ], [])(db);
    expect(kantenVorschlaege(db, 1).length).toBe(1);
  });
});

/* ============================================================ */
describe("getUnlockedBy (Spiegel von getPrerequisites)", () => {
  it("liefert die Knoten, für die dieser Knoten Voraussetzung ist — nur prerequisite_of", () => {
    const db = createDefaultDB();
    seedPaket(
      [mkNode("basis"), mkNode("z1"), mkNode("z2"), mkNode("rel")],
      [
        mkEdge("e1", "basis", "z1", "prerequisite_of", "hard"),
        mkEdge("e2", "basis", "z2", "prerequisite_of", "soft"),
        mkEdge("e3", "basis", "rel", "related_to", "soft"), // zählt NICHT als freigeschaltet
      ],
    )(db);
    expect(getUnlockedBy(db, "basis").map((x) => x.node.id).sort()).toEqual(["z1", "z2"]);
    expect(getUnlockedBy(db, "z1")).toEqual([]); // Blatt schaltet nichts frei
  });
});

/* ============================================================ */
describe("getLearningPath (Randfälle)", () => {
  it("Ziel ohne Voraussetzungen ergibt genau [Ziel]", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("solo")], [])(db);
    expect(getLearningPath(db, "solo").map((n) => n.id)).toEqual(["solo"]);
  });

  it("unbekannte Ziel-Id ergibt einen leeren Pfad (kein Knoten gefunden)", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("a")], [])(db);
    expect(getLearningPath(db, "gibtsnicht")).toEqual([]);
  });

  it("Diamant A→B, A→C, B→D, C→D: A zuerst, D zuletzt, Topologie hält", () => {
    const db = createDefaultDB();
    const edges = [mkEdge("e1", "A", "B"), mkEdge("e2", "A", "C"), mkEdge("e3", "B", "D"), mkEdge("e4", "C", "D")];
    seedPaket([mkNode("A"), mkNode("B"), mkNode("C"), mkNode("D")], edges)(db);
    const pfad = getLearningPath(db, "D");
    expect(pfad.map((n) => n.id)).toEqual(["A", "B", "C", "D"]);
    pruefeTopologie(pfad, edges);
  });
});

/* ============================================================ */
describe("Mastery-Verfall (hatVerfallKandidaten / wendeVerfallAn)", () => {
  const STICHTAG = new Date("2020-03-15T00:00:00.000Z").getTime(); // ~74 Tage nach T
  const IN_30_TAGEN = new Date("2020-01-20T00:00:00.000Z").getTime(); // 19 Tage nach T

  it("erkennt veraltete Nicht-Ref-Knoten mit mastery > 0 als Kandidaten", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("alt", { mastery: 50 })], [])(db);
    expect(hatVerfallKandidaten(db, STICHTAG)).toBe(true);
    expect(hatVerfallKandidaten(db, IN_30_TAGEN)).toBe(false); // noch keine 30 Tage vergangen
  });

  it("mastery-0-Knoten und Wort-Ref-Knoten sind NIE Verfall-Kandidaten", () => {
    const db = createDefaultDB();
    seedPaket([
      mkNode("null", { mastery: 0 }),
      mkNode("wort", { ref: { art: "wort", refId: "w" }, mastery: 90 }),
    ], [])(db);
    expect(hatVerfallKandidaten(db, STICHTAG)).toBe(false);
  });

  it("zieht 10 Punkte ab, stempelt updatedAt neu und ist danach idempotent (Floor bei 0)", () => {
    const db = createDefaultDB();
    seedPaket([mkNode("alt", { mastery: 5 }), mkNode("frisch", { mastery: 40, updatedAt: new Date(STICHTAG).toISOString() })], [])(db);
    wendeVerfallAn(STICHTAG)(db);
    const byId = (id: string) => getNodes(db).find((n) => n.id === id)!;
    expect(byId("alt").mastery).toBe(0);      // 5 - 10 → auf 0 geklemmt
    expect(byId("alt").updatedAt).toBe(new Date(STICHTAG).toISOString());
    expect(byId("frisch").mastery).toBe(40);  // am Stichtag angefasst → kein Verfall
    // zweiter Lauf am selben Stichtag: nichts mehr fällig
    expect(hatVerfallKandidaten(db, STICHTAG)).toBe(false);
    wendeVerfallAn(STICHTAG)(db);
    expect(byId("alt").mastery).toBe(0);
  });
});
