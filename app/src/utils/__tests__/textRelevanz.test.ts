import { describe, expect, it } from "vitest";
import { sucheRelevant, tokenisiere } from "../textRelevanz";

const docs = [
  { id: "a", text: "Einkaufsliste für die Woche: Brot Milch Eier" },
  { id: "b", text: "Finanzen Budget Monatsbericht Budget Budget" },
  { id: "c", text: "Notiz über den Elektriker Kurs NIN Normen" },
];

describe("sucheRelevant (BM25)", () => {
  it("filtert Dokumente ohne Treffer heraus", () => {
    const r = sucheRelevant(docs, "budget", (d) => d.text);
    expect(r.map((d) => d.id)).toEqual(["b"]);
  });
  it("leere Anfrage lässt die Liste unverändert", () => {
    expect(sucheRelevant(docs, "  ", (d) => d.text)).toEqual(docs);
  });
  it("höhere Begriffs-Frequenz gewinnt bei gleicher Doklänge", () => {
    const zwei = [
      { id: "einmal", text: "budget plan woche essen zeug ding" },
      { id: "dreimal", text: "budget budget budget woche zeug ding" },
    ];
    const r = sucheRelevant(zwei, "budget", (d) => d.text);
    expect(r[0].id).toBe("dreimal");
  });
});

describe("tokenisiere", () => {
  it("liefert kleingeschriebene Wort-Tokens", () => {
    expect(tokenisiere("Brot, Milch!")).toContain("brot");
    expect(tokenisiere("Brot, Milch!")).toContain("milch");
  });
});
