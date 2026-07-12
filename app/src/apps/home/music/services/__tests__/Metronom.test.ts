import { describe, it, expect } from "vitest";
import { tapTempo, tapGenauigkeit, metronomTaktart, metronomStatus } from "../Metronom";

describe("tapTempo", () => {
  it("gleichmäßige Taps alle 500 ms → 120 BPM", () => {
    expect(tapTempo([0, 500, 1000, 1500])).toBe(120);
  });
  it("zu wenige Taps → null", () => {
    expect(tapTempo([0, 500])).toBeNull();
  });
  it("unplausible Abstände (zu schnell) werden verworfen", () => {
    expect(tapTempo([0, 50, 100, 150])).toBeNull();
  });
  it("klemmt auf 40–220 BPM", () => {
    expect(tapTempo([0, 260, 520, 780])).toBeLessThanOrEqual(220);
    expect(tapTempo([0, 1900, 3800, 5700])).toBeGreaterThanOrEqual(40);
  });
});

describe("tapGenauigkeit", () => {
  it("misst den Abstand zum nächsten Beat", () => {
    expect(tapGenauigkeit(1030, [500, 1000, 1500])).toBe(30);
    expect(tapGenauigkeit(1490, [500, 1000, 1500])).toBe(10);
  });
  it("ohne Beats → null", () => {
    expect(tapGenauigkeit(100, [])).toBeNull();
  });
});

describe("metronomTaktart", () => {
  it("setzt die Taktart und den Schlagzähler zurück", () => {
    metronomTaktart(3);
    expect(metronomStatus().taktart).toBe(3);
    expect(metronomStatus().schlag).toBe(0);
  });
  it("klemmt auf 2–12 Schläge", () => {
    metronomTaktart(1);
    expect(metronomStatus().taktart).toBe(2);
    metronomTaktart(99);
    expect(metronomStatus().taktart).toBe(12);
  });
});
