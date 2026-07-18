import { describe, it, expect } from "vitest";
import { KARTEN_TIPPS, tippDesTages } from "./KartenTipps";

describe("tippDesTages", () => {
  it("rotiert deterministisch über die Tipps", () => {
    expect(tippDesTages(0)).toBe(KARTEN_TIPPS[0]);
    expect(tippDesTages(1)).toBe(KARTEN_TIPPS[1]);
    expect(tippDesTages(KARTEN_TIPPS.length)).toBe(KARTEN_TIPPS[0]); // wrap
  });
  it("verträgt negative Indizes", () => {
    expect(KARTEN_TIPPS).toContain(tippDesTages(-1));
  });
});
