import { describe, expect, it } from "vitest";
import { berechneGraphPositionen } from "./graphPositionen";
import { GRAPH_STILE, type UniKnoten, type UniKante } from "./UniversumGraph";

const knoten: UniKnoten[] = [
  { id: "zentrum", titel: "RED", typ: "zentrum", hub: "", tab: "knowledge", grad: 1, farbe: "#ffffff" },
  { id: "hub:brain", titel: "Wissen", typ: "hub", hub: "", tab: "knowledge", grad: 3, farbe: "#ffffff" },
  { id: "a", titel: "Alpha", typ: "notiz", hub: "hub:brain", tab: "wissen", grad: 2, farbe: "#ffffff", zeit: "2026-10-01" },
  { id: "b", titel: "Beta", typ: "notiz", hub: "hub:brain", tab: "wissen", grad: 1, farbe: "#ffffff", zeit: "2026-10-02" },
];
const kanten: UniKante[] = [
  { von: "zentrum", zu: "hub:brain", art: "struktur" },
  { von: "hub:brain", zu: "a", art: "struktur" },
  { von: "a", zu: "b", art: "link" },
];

describe("graph layout outside React", () => {
  it.each(GRAPH_STILE.map(({ id }) => [id] as const))("%s positions every node deterministically without mutating inputs", (stil) => {
    const before = structuredClone({ knoten, kanten });
    const first = berechneGraphPositionen(knoten, kanten, stil);
    expect(berechneGraphPositionen(knoten, kanten, stil)).toEqual(first);
    for (const node of knoten) {
      const position = first.pos.get(node.id);
      expect(position, node.id).toBeDefined();
      expect(Object.values(position!).every(Number.isFinite), node.id).toBe(true);
    }
    expect({ knoten, kanten }).toEqual(before);
  });

  it("ignores dangling links in the force layout", () => {
    const dangling: UniKante = { von: "a", zu: "missing", art: "link" };
    expect(berechneGraphPositionen(knoten, [...kanten, dangling], "galaxy"))
      .toEqual(berechneGraphPositionen(knoten, kanten, "galaxy"));
  });
});
