import { describe, it, expect } from "vitest";
import { layoutNeueWelt, NEUE_WELT_IDS } from "./graphLayouts";
import type { UniKnoten } from "./UniversumGraph";
import type { TabId } from "../../../app/redOsSpaces";

/* Die 14 zusätzlichen 3D-Welt-Layouts sind reine deterministische Funktionen.
 * Tests sichern: existierende Welten → null (Engine rechnet selbst), neue
 * Welten → endliche Position je Knoten, deterministisch. */

function knoten(id: string, typ: UniKnoten["typ"], hub: string): UniKnoten {
  return { id, titel: id, typ, farbe: "#ccc", tab: "knowledge" as TabId, grad: 0, hub };
}

const NODES: UniKnoten[] = [
  knoten("H1", "hub", "H1"), knoten("H2", "hub", "H2"),
  knoten("a", "notiz", "H1"), knoten("b", "notiz", "H1"), knoten("c", "notiz", "H1"),
  knoten("d", "notiz", "H2"), knoten("e", "notiz", "H2"), knoten("f", "notiz", "H2"),
];

describe("layoutNeueWelt", () => {
  it("liefert null für bestehende Welten (Engine rechnet selbst)", () => {
    expect(layoutNeueWelt("galaxy", NODES)).toBeNull();
    expect(layoutNeueWelt("kugel", NODES)).toBeNull();
  });

  it("positioniert jeden Knoten mit endlichen Koordinaten in ALLEN 14 neuen Welten", () => {
    for (const stil of NEUE_WELT_IDS) {
      const res = layoutNeueWelt(stil, NODES);
      expect(res, `Welt ${stil} liefert kein Ergebnis`).not.toBeNull();
      expect(res!.pos.has("zentrum")).toBe(true);
      for (const n of NODES) {
        const p = res!.pos.get(n.id);
        expect(p, `Welt ${stil}: Knoten ${n.id} ohne Position`).toBeDefined();
        expect(Number.isFinite(p!.x) && Number.isFinite(p!.y) && Number.isFinite(p!.z), `Welt ${stil}: ${n.id} nicht endlich`).toBe(true);
      }
    }
  });

  it("ist deterministisch", () => {
    const a = layoutNeueWelt("torus", NODES)!;
    const b = layoutNeueWelt("torus", NODES)!;
    for (const n of NODES) {
      expect(a.pos.get(n.id)).toEqual(b.pos.get(n.id));
    }
  });
});
