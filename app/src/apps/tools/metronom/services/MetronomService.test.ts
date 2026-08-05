import { describe, expect, it } from "vitest";
import { bpmZuIntervallMs, intervallZuBpm, istBetont, klemmeBpm, tapTempo } from "./MetronomService";

describe("bpmZuIntervallMs", () => {
  it("wandelt 120 BPM in 500 ms", () => {
    expect(bpmZuIntervallMs(120)).toBe(500);
  });
  it("liefert Infinity bei bpm<=0", () => {
    expect(bpmZuIntervallMs(0)).toBe(Infinity);
    expect(bpmZuIntervallMs(-10)).toBe(Infinity);
  });
});

describe("intervallZuBpm", () => {
  it("wandelt 500 ms in 120 BPM", () => {
    expect(intervallZuBpm(500)).toBe(120);
  });
  it("liefert 0 bei ms<=0", () => {
    expect(intervallZuBpm(0)).toBe(0);
    expect(intervallZuBpm(-5)).toBe(0);
  });
});

describe("tapTempo", () => {
  it("mittelt Abstände zu BPM", () => {
    expect(tapTempo([0, 500, 1000])).toBe(120);
  });
  it("liefert null bei weniger als 2 Werten", () => {
    expect(tapTempo([0])).toBeNull();
    expect(tapTempo([])).toBeNull();
  });
  it("nutzt nur die letzten 4 Abstände", () => {
    // 5 Taps -> 4 Abstände à 500 ms -> 120 BPM
    expect(tapTempo([0, 500, 1000, 1500, 2000])).toBe(120);
  });
});

describe("klemmeBpm", () => {
  it("begrenzt nach oben auf 300", () => {
    expect(klemmeBpm(500)).toBe(300);
  });
  it("begrenzt nach unten auf 30", () => {
    expect(klemmeBpm(10)).toBe(30);
  });
  it("rundet innerhalb des Bereichs", () => {
    expect(klemmeBpm(120.4)).toBe(120);
  });
});

describe("istBetont", () => {
  it("Takt-1 ist betont", () => {
    expect(istBetont(0, 4)).toBe(true);
  });
  it("weitere Schläge sind unbetont", () => {
    expect(istBetont(1, 4)).toBe(false);
  });
  it("false bei ungültiger Taktart", () => {
    expect(istBetont(0, 0)).toBe(false);
  });
});
