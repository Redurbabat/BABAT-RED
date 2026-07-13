import { describe, it, expect, beforeEach } from "vitest";
import { favoriten, istFavorit, toggleFavorit } from "../MusikFavoriten";

describe("MusikFavoriten", () => {
  beforeEach(() => localStorage.clear());
  const dur = { art: "skala" as const, grund: "C", id: "dur" };
  const moll = { art: "akkord" as const, grund: "A", id: "moll" };

  it("togglet an und aus", () => {
    expect(istFavorit(dur)).toBe(false);
    toggleFavorit(dur);
    expect(istFavorit(dur)).toBe(true);
    toggleFavorit(dur);
    expect(istFavorit(dur)).toBe(false);
  });
  it("unterscheidet Skala vs Akkord und Grundton", () => {
    toggleFavorit(dur);
    expect(istFavorit(moll)).toBe(false);
    expect(istFavorit({ art: "skala", grund: "D", id: "dur" })).toBe(false);
  });
  it("neueste zuerst", () => {
    toggleFavorit(dur); toggleFavorit(moll);
    expect(favoriten()[0].grund).toBe("A");
  });
});
