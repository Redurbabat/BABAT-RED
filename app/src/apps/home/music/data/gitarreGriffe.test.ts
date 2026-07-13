import { describe, it, expect } from "vitest";
import { GITARRE_GRIFFE } from "./gitarreGriffe";
import { STIMMUNGEN, noteAmBund, akkordToene, noteIndex } from "../services/Musiktheorie";

const SAITEN = STIMMUNGEN.find((s) => s.id === "gitarre")!.saiten;

describe("Gitarrengriffe stimmen mit ihrem Akkord überein", () => {
  for (const g of GITARRE_GRIFFE) {
    it(`${g.name} klingt als ${g.symbol}`, () => {
      const gespielt = new Set(
        g.buende.map((b, i) => (b == null ? null : noteIndex(noteAmBund(SAITEN[i], b)))).filter((n): n is number => n != null),
      );
      const soll = new Set(akkordToene(g.symbol).map(noteIndex));
      // Jede gespielte Note gehört zum Akkord, und jede Akkordnote kommt vor.
      for (const n of gespielt) expect(soll.has(n)).toBe(true);
      for (const n of soll) expect(gespielt.has(n)).toBe(true);
    });
  }
  it("hat 6 Bund-Angaben je Griff", () => {
    for (const g of GITARRE_GRIFFE) expect(g.buende.length).toBe(6);
  });
});
