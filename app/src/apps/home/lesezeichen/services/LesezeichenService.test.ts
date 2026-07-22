import { describe, it, expect } from "vitest";
import {
  normalisiereUrl,
  fuegeHinzu,
  entferne,
  filter,
  type Lesezeichen,
} from "./LesezeichenService";

function bsp(): Lesezeichen[] {
  return [
    { id: "1", titel: "GitHub", url: "https://github.com", tag: "code" },
    { id: "2", titel: "Wikipedia", url: "https://de.wikipedia.org", tag: "wissen" },
    { id: "3", titel: "Wetter", url: "https://wetter.com", tag: "alltag" },
  ];
}

describe("normalisiereUrl", () => {
  it("ergänzt https:// bei fehlendem Schema", () => {
    expect(normalisiereUrl("example.com")).toBe("https://example.com");
  });

  it("lässt vorhandenes http-Schema unverändert", () => {
    expect(normalisiereUrl("http://a.b")).toBe("http://a.b");
  });

  it("lässt vorhandenes https-Schema unverändert", () => {
    expect(normalisiereUrl("https://a.b")).toBe("https://a.b");
  });

  it("liefert leeren String bei leerer Eingabe", () => {
    expect(normalisiereUrl("   ")).toBe("");
  });
});

describe("fuegeHinzu", () => {
  it("fügt ein normalisiertes Lesezeichen vorne hinzu", () => {
    const start: Lesezeichen[] = [];
    const next = fuegeHinzu(start, { titel: "Test", url: "test.de", tag: "x" }, "abc");
    expect(next).toHaveLength(1);
    expect(next[0]).toEqual({ id: "abc", titel: "Test", url: "https://test.de", tag: "x" });
  });

  it("mutiert die Original-Liste nicht", () => {
    const start: Lesezeichen[] = [];
    fuegeHinzu(start, { titel: "Test", url: "test.de", tag: "x" }, "abc");
    expect(start).toHaveLength(0);
  });

  it("trimmt Titel und Tag", () => {
    const next = fuegeHinzu([], { titel: "  A  ", url: "a.de", tag: "  b  " }, "1");
    expect(next[0].titel).toBe("A");
    expect(next[0].tag).toBe("b");
  });
});

describe("entferne", () => {
  it("entfernt das Lesezeichen mit passender id", () => {
    const next = entferne(bsp(), "2");
    expect(next.map((l) => l.id)).toEqual(["1", "3"]);
  });

  it("ist rein — Original bleibt unverändert", () => {
    const original = bsp();
    entferne(original, "2");
    expect(original).toHaveLength(3);
  });

  it("liefert unveränderte Länge bei unbekannter id", () => {
    expect(entferne(bsp(), "999")).toHaveLength(3);
  });
});

describe("filter", () => {
  it("findet über den Titel (case-insensitiv)", () => {
    const res = filter(bsp(), "wiki");
    expect(res.map((l) => l.id)).toEqual(["2"]);
  });

  it("findet über den Tag", () => {
    const res = filter(bsp(), "code");
    expect(res.map((l) => l.id)).toEqual(["1"]);
  });

  it("findet über die URL", () => {
    const res = filter(bsp(), "wetter.com");
    expect(res.map((l) => l.id)).toEqual(["3"]);
  });

  it("liefert die volle Liste bei leerer Suche", () => {
    expect(filter(bsp(), "  ")).toHaveLength(3);
  });

  it("liefert leere Liste ohne Treffer", () => {
    expect(filter(bsp(), "xyz")).toHaveLength(0);
  });
});
