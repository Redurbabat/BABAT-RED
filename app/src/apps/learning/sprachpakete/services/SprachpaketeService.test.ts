import { describe, it, expect } from "vitest";
import { sucheWoerter, type PaketWort } from "./SprachpaketeService";

const woerter: PaketWort[] = [
  { w: "su", ue: ["Wasser"] },
  { w: "ekmek", ue: ["Brot"], cefr: "A1" },
  { w: "okul", ue: ["Schule"], cefr: "B1" },
  { w: "kitap", ue: ["Buch"], cefr: "A1" },
];

describe("sucheWoerter", () => {
  it("leere Suche → alle (bis max)", () => {
    expect(sucheWoerter(woerter, "", "").length).toBe(4);
  });
  it("trifft die deutsche Bedeutung", () => {
    expect(sucheWoerter(woerter, "wasser", "").map((w) => w.w)).toEqual(["su"]);
  });
  it("trifft das Lemma (Teilstring)", () => {
    expect(sucheWoerter(woerter, "ek", "").map((w) => w.w)).toEqual(["ekmek"]);
  });
  it("CEFR-Filter", () => {
    expect(sucheWoerter(woerter, "", "A1").map((w) => w.w).sort()).toEqual(["ekmek", "kitap"]);
  });
  it("CEFR + Suchtext kombiniert", () => {
    expect(sucheWoerter(woerter, "buch", "A1").map((w) => w.w)).toEqual(["kitap"]);
  });
  it("max begrenzt die Trefferzahl", () => {
    expect(sucheWoerter(woerter, "", "", 2).length).toBe(2);
  });
});
