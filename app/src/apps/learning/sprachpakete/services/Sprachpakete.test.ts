import { describe, it, expect } from "vitest";
import { sucheWoerter, type PaketWort } from "./SprachpaketeService";

const woerter: PaketWort[] = [
  { w: "su", ue: ["Wasser"], pos: "noun", cefr: "A1" },
  { w: "ekmek", ue: ["Brot"], pos: "noun", cefr: "A1" },
  { w: "okul", ue: ["Schule"], pos: "noun", cefr: "A2" },
  { w: "düşünmek", ue: ["denken", "nachdenken"], pos: "verb", cefr: "B1" },
];

describe("sucheWoerter", () => {
  it("findet über das Lemma", () => {
    expect(sucheWoerter(woerter, "ekmek", "").map((e) => e.w)).toEqual(["ekmek"]);
  });
  it("findet über die deutsche Bedeutung", () => {
    expect(sucheWoerter(woerter, "wasser", "").map((e) => e.w)).toEqual(["su"]);
    expect(sucheWoerter(woerter, "nachdenken", "").map((e) => e.w)).toEqual(["düşünmek"]);
  });
  it("filtert nach CEFR", () => {
    expect(sucheWoerter(woerter, "", "A1").length).toBe(2);
    expect(sucheWoerter(woerter, "", "B1").map((e) => e.w)).toEqual(["düşünmek"]);
  });
  it("kombiniert Suche + CEFR", () => {
    expect(sucheWoerter(woerter, "schule", "A1")).toEqual([]); // okul ist A2
    expect(sucheWoerter(woerter, "schule", "A2").map((e) => e.w)).toEqual(["okul"]);
  });
  it("leere Anfrage ohne Filter → alle (bis max)", () => {
    expect(sucheWoerter(woerter, "", "").length).toBe(4);
  });
});
