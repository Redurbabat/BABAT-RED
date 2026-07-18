import { describe, expect, it } from "vitest";
import { sucheRelevant, tokenisiere } from "../textRelevanz";

describe("tokenisiere", () => {
  it("lowercases and splits on non-letter/number characters", () => {
    expect(tokenisiere("Garten-Werkzeug, mal!")).toEqual(["garten", "werkzeug", "mal"]);
  });

  it("keeps German and Kurdish unicode letters within words", () => {
    expect(tokenisiere("Über çav şevê Straße")).toEqual(["über", "çav", "şevê", "straße"]);
  });

  it("drops single-character tokens", () => {
    expect(tokenisiere("a bb c dd")).toEqual(["bb", "dd"]);
  });
});

describe("sucheRelevant", () => {
  const items = [
    { id: "a", text: "Garten Werkzeug kaufen" },
    { id: "b", text: "Automatisches Auto waschen" },
    { id: "c", text: "Rezept für Kuchen" },
  ];
  const getText = (x: (typeof items)[number]) => x.text;

  it("returns items unchanged when the query is empty", () => {
    expect(sucheRelevant(items, "", getText)).toEqual(items);
  });

  it("finds matches regardless of query word order", () => {
    const treffer = sucheRelevant(items, "Werkzeug Garten", getText);
    expect(treffer.map((t) => t.id)).toEqual(["a"]);
  });

  it("matches substrings within a compound word (German compounding)", () => {
    // "auto" should match "Automatisches"/"Auto" — a plain exact-token match would miss this.
    const treffer = sucheRelevant(items, "auto", getText);
    expect(treffer.map((t) => t.id)).toEqual(["b"]);
  });

  it("excludes items with zero matching terms", () => {
    const treffer = sucheRelevant(items, "Fahrrad", getText);
    expect(treffer).toEqual([]);
  });

  it("ranks a document with more query-term occurrences higher", () => {
    const docs = [
      { id: "wenig", text: "Kuchen backen" },
      { id: "viel", text: "Kuchen Kuchen Kuchen backen" },
    ];
    const treffer = sucheRelevant(docs, "Kuchen", (d) => d.text);
    expect(treffer[0].id).toBe("viel");
  });
});
