import { describe, expect, it } from "vitest";
import { adaptiveCanvasDpr, isConstrainedExperience, shouldReduceExperience } from "./adaptiveExperience";

describe("adaptiveExperience", () => {
  it("reduziert bei Datensparen, 2G oder niedrigem Akku", () => {
    expect(shouldReduceExperience({ saveData: true })).toBe(true);
    expect(shouldReduceExperience({ effectiveType: "2g" })).toBe(true);
    expect(shouldReduceExperience({ batteryLevel: 0.19, batteryCharging: false })).toBe(true);
  });

  it("begrenzt mobile und schwache Geräte auf 1.25 DPR", () => {
    expect(adaptiveCanvasDpr({ viewportWidth: 320, deviceMemory: 8, hardwareConcurrency: 8 }, 2)).toBeLessThanOrEqual(1.25);
    expect(adaptiveCanvasDpr({ viewportWidth: 1440, deviceMemory: 4, hardwareConcurrency: 4 }, 2)).toBeLessThanOrEqual(1.25);
  });

  it("begrenzt den Sparmodus auf 1 DPR", () => {
    expect(adaptiveCanvasDpr({ viewportWidth: 1440, saveData: true }, 2)).toBe(1);
  });

  it("wechselt auf sehr kleinen oder sehr schwachen Geräten in den statischen Modus", () => {
    expect(isConstrainedExperience({ viewportWidth: 390 })).toBe(true);
    expect(isConstrainedExperience({ viewportWidth: 1280, deviceMemory: 8, hardwareConcurrency: 8 })).toBe(false);
  });
});
