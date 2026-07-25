import { beforeEach, describe, expect, it } from "vitest";
import {
  FITNESS_DEFAULT_VIEW,
  FITNESS_VIEW_IDS,
  FITNESS_VIEW_STORAGE_KEY,
  fitnessViewAusPfad,
  istFitnessViewId,
  leseFitnessView,
  merkeFitnessView,
} from "./fitnessNavigation";

describe("Fitness navigation", () => {
  beforeEach(() => localStorage.clear());

  it("keeps a typed allowlist for all ten views", () => {
    expect(FITNESS_VIEW_IDS).toHaveLength(10);
    expect(FITNESS_VIEW_IDS.every(istFitnessViewId)).toBe(true);
    expect(istFitnessViewId("kaputt")).toBe(false);
  });

  it("lets a valid route win over the persisted view", () => {
    expect(fitnessViewAusPfad(["plan"], "training")).toEqual({
      view: "plan",
      quelle: "route",
      kanonisch: true,
    });
  });

  it("uses a validated persisted view for the base route", () => {
    merkeFitnessView("einkauf");
    expect(leseFitnessView()).toBe("einkauf");
    expect(fitnessViewAusPfad([], leseFitnessView()).view).toBe("einkauf");
  });

  it("removes invalid persistence and falls back for malformed routes", () => {
    localStorage.setItem(FITNESS_VIEW_STORAGE_KEY, "kaputt");
    expect(leseFitnessView()).toBe(FITNESS_DEFAULT_VIEW);
    expect(localStorage.getItem(FITNESS_VIEW_STORAGE_KEY)).toBeNull();
    expect(fitnessViewAusPfad(["plan", "extra"], "training")).toEqual({
      view: FITNESS_DEFAULT_VIEW,
      quelle: "default",
      kanonisch: false,
    });
  });
});
