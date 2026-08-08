import { describe, expect, it } from "vitest";
import { searchScore } from "./KernelSearchService";

describe("searchScore", () => {
  it("priorisiert exakte und beginnende Treffer", () => {
    expect(searchScore("Basel", "Basel")).toBeGreaterThan(searchScore("Basel", "Basel Projekt"));
    expect(searchScore("Basel", "Reise nach Basel")).toBeGreaterThan(0);
  });
  it("ignoriert zu kurze und fremde Suchbegriffe", () => {
    expect(searchScore("b", "Basel")).toBe(0);
    expect(searchScore("Zürich", "Basel")).toBe(0);
  });
});
