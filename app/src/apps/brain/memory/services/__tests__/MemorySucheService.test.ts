import { describe, it, expect } from "vitest";
import { sucheAlles } from "../MemorySucheService";
import type { DB } from "../../../../../database/schema";

function db(atlas?: Record<string, unknown>): DB {
  return { atlas } as unknown as DB;
}

describe("MemorySucheService — gelernte Länder (AT-094)", () => {
  it("findet ein gelerntes Land über die Hauptstadt", () => {
    const erg = sucheAlles(db({ weltGelernt: ["CHE"] }), "bern");
    const land = erg.treffer.find((t) => t.typ === "land");
    expect(land).toBeDefined();
    expect(land!.titel).toMatch(/Schweiz/);
    expect(land!.snippet).toMatch(/Bern/);
    expect(land!.zielTab).toBe("atlas");
  });

  it("findet Länder über Währung und Sprache (Zusatzfakten)", () => {
    const basis = db({ weltGelernt: ["CHE", "JPN"] });
    expect(sucheAlles(basis, "chf").treffer.some((t) => t.typ === "land" && /Schweiz/.test(t.titel))).toBe(true);
    expect(sucheAlles(basis, "japanisch").treffer.some((t) => t.typ === "land" && /Japan/.test(t.titel))).toBe(true);
  });

  it("NICHT gelernte Länder tauchen nicht auf (kein Welt-Dump)", () => {
    const erg = sucheAlles(db({ weltGelernt: ["CHE"] }), "japan");
    expect(erg.treffer.some((t) => t.typ === "land")).toBe(false);
    // ganz ohne Atlas-Nutzung: keine land-Treffer
    expect(sucheAlles(db(), "schweiz").treffer.some((t) => t.typ === "land")).toBe(false);
  });
});
