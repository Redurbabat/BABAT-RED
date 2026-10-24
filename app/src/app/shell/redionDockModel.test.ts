import { describe, expect, it } from "vitest";
import { QUIET_AREAS } from "./quietAreas";
import { dockDestinations, isUpwardDockGesture, MAX_DOCK_DESTINATIONS } from "./redionDockModel";

describe("Redion mobile dock – gestures and destinations", () => {
  it("keeps the same five registered main areas", () => {
    expect(QUIET_AREAS.map((area) => area.id)).toEqual(["heute", "lernen", "wissen", "koerper", "mehr"]);
  });

  it("shows no more than five real, distinct routes per area", () => {
    for (const area of QUIET_AREAS) {
      const targets = dockDestinations(area.id);
      expect(targets.length).toBeGreaterThan(0);
      expect(targets.length).toBeLessThanOrEqual(MAX_DOCK_DESTINATIONS);
      expect(new Set(targets.map((target) => target.tab)).size).toBe(targets.length);
      expect(targets).toEqual(area.entries.slice(0, MAX_DOCK_DESTINATIONS));
    }
  });

  it("opens the shelf only for a deliberate upward gesture", () => {
    expect(isUpwardDockGesture(0, -21)).toBe(true);
    expect(isUpwardDockGesture(6, -34)).toBe(true);
    expect(isUpwardDockGesture(0, -20)).toBe(false);
    expect(isUpwardDockGesture(0, 0)).toBe(false);
    expect(isUpwardDockGesture(0, 40)).toBe(false);
    expect(isUpwardDockGesture(50, -25)).toBe(false);
    expect(isUpwardDockGesture(-50, -25)).toBe(false);
  });
});
