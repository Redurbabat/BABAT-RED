import { describe, it, expect } from "vitest";
import { analyzeGraph, graphHealthLabel } from "./GraphInsights";
import type { UniKnoten, UniKante } from "./UniversumGraph";
import type { TabId } from "../../../app/redOsSpaces";

/* GraphInsights ist der Analyse-Kern der Wissenswelt: Score/Health, Dichte,
 * Cross-Space, Komponenten, Artikulationsknoten (Tarjan) und Brücken-
 * Vorschläge — alles ungetestet. Diese Tests sichern die Graph-Algorithmen. */

function knoten(p: Partial<UniKnoten> & { id: string }): UniKnoten {
  return {
    id: p.id, titel: p.titel ?? p.id, typ: p.typ ?? "notiz", farbe: "#ccc",
    tab: (p.tab ?? "knowledge") as TabId, grad: p.grad ?? 0, hub: p.hub ?? "H",
    zeit: p.zeit, favorit: p.favorit,
  };
}
const link = (von: string, zu: string, art: UniKante["art"] = "link"): UniKante => ({ von, zu, art });

describe("analyzeGraph", () => {
  it("liefert einen fragilen Nullwert für den leeren Graphen", () => {
    const g = analyzeGraph([], []);
    expect(g.score).toBe(0);
    expect(g.health).toBe("fragile");
    expect(g.components).toBe(0);
    expect(g.largestComponent).toBe(0);
  });

  it("zählt Kanten-Mix, Waisen und findet den Artikulationsknoten (a–b–c)", () => {
    const nodes = [
      knoten({ id: "H", typ: "hub", hub: "H" }),
      knoten({ id: "a", grad: 1, hub: "H" }),
      knoten({ id: "b", grad: 2, hub: "H" }),
      knoten({ id: "c", grad: 1, hub: "H" }),
    ];
    const edges = [link("a", "b"), link("b", "c")];
    const g = analyzeGraph(nodes, edges);
    expect(g.edgeMix.link).toBe(2);
    expect(g.orphans).toBe(2);              // a und c haben grad ≤ 1
    expect(g.components).toBe(1);
    expect(g.largestComponent).toBe(3);
    expect(g.fragmentation).toBe(0);
    expect(g.articulationNodes.map((n) => n.id)).toContain("b");
    expect(g.topNodes[0].id).toBe("b");     // höchster Grad zuerst
  });

  it("erkennt Cross-Space-Kanten und Hub-Verteilung", () => {
    const nodes = [
      knoten({ id: "H1", typ: "hub", hub: "H1" }),
      knoten({ id: "H2", typ: "hub", hub: "H2" }),
      knoten({ id: "a", grad: 2, hub: "H1" }),
      knoten({ id: "b", grad: 1, hub: "H1" }),
      knoten({ id: "d", grad: 1, hub: "H2" }),
    ];
    const edges = [link("a", "d"), link("a", "b", "tag")];
    const g = analyzeGraph(nodes, edges);
    expect(g.crossSpace).toBe(1);            // a(H1) ↔ d(H2)
    expect(g.edgeMix.tag).toBe(1);
    expect(g.hubs.length).toBe(2);
    expect(g.hubs[0].nodes).toBe(2);         // H1 hat die meisten Daten-Knoten
    expect(g.bridgeSuggestions.length).toBeGreaterThanOrEqual(1);
  });

  it("zählt Ghost-Knoten und bricht getrennte Komponenten korrekt auf", () => {
    const nodes = [
      knoten({ id: "a", grad: 1 }),
      knoten({ id: "b", grad: 1 }),
      knoten({ id: "insel", grad: 0 }),
      knoten({ id: "g1", typ: "ghost", grad: 1 }),
    ];
    const edges = [link("a", "b")];
    const g = analyzeGraph(nodes, edges);
    expect(g.ghosts).toBe(1);
    expect(g.components).toBe(3);            // {a,b}, {insel}, {g1}
    expect(g.opportunities.length).toBeGreaterThanOrEqual(1);
  });

  it("liefert lesbare Health-Labels", () => {
    expect(graphHealthLabel("excellent")).toBe("Sehr stark");
    expect(graphHealthLabel("fragile")).toBe("Noch fragil");
  });
});
