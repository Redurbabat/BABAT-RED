import { describe, it, expect } from "vitest";
import { ostern, feiertage } from "./FeiertageService";

describe("ostern", () => {
  it("berechnet Ostersonntag 2026 auf den 5. April", () => {
    expect(ostern(2026)).toEqual({ monat: 4, tag: 5 });
  });

  it("berechnet Ostersonntag 2024 auf den 31. März", () => {
    expect(ostern(2024)).toEqual({ monat: 3, tag: 31 });
  });

  it("liefert plausible Monate (März oder April)", () => {
    for (const j of [2000, 2010, 2020, 2027, 2030]) {
      const o = ostern(j);
      expect(o.monat === 3 || o.monat === 4).toBe(true);
      expect(o.tag).toBeGreaterThanOrEqual(1);
      expect(o.tag).toBeLessThanOrEqual(31);
    }
  });
});

describe("feiertage", () => {
  const liste2026 = feiertage(2026);

  it("enthält den Nationalfeiertag am 1. August", () => {
    const national = liste2026.find((f) => f.name.includes("National"));
    expect(national).toBeDefined();
    expect(national?.datum).toBe("2026-08-01");
    expect(national?.beweglich).toBe(false);
  });

  it("enthält Karfreitag am 3. April 2026 (beweglich)", () => {
    const kf = liste2026.find((f) => f.name === "Karfreitag");
    expect(kf).toBeDefined();
    expect(kf?.datum).toBe("2026-04-03");
    expect(kf?.beweglich).toBe(true);
  });

  it("enthält Auffahrt am 14. Mai 2026 (beweglich)", () => {
    const auf = liste2026.find((f) => f.name === "Auffahrt");
    expect(auf).toBeDefined();
    expect(auf?.datum).toBe("2026-05-14");
    expect(auf?.beweglich).toBe(true);
  });

  it("enthält Ostermontag am 6. April 2026", () => {
    const om = liste2026.find((f) => f.name === "Ostermontag");
    expect(om?.datum).toBe("2026-04-06");
  });

  it("enthält Pfingstmontag am 25. Mai 2026", () => {
    const pm = liste2026.find((f) => f.name === "Pfingstmontag");
    expect(pm?.datum).toBe("2026-05-25");
  });

  it("enthält alle sechs festen Feiertage", () => {
    const feste = liste2026.filter((f) => !f.beweglich).map((f) => f.datum);
    expect(feste).toEqual(
      expect.arrayContaining([
        "2026-01-01",
        "2026-01-02",
        "2026-05-01",
        "2026-08-01",
        "2026-12-25",
        "2026-12-26",
      ]),
    );
  });

  it("liefert genau 10 Feiertage", () => {
    expect(liste2026).toHaveLength(10);
  });

  it("ist aufsteigend nach Datum sortiert", () => {
    const daten = liste2026.map((f) => f.datum);
    const sortiert = [...daten].sort((a, b) => a.localeCompare(b));
    expect(daten).toEqual(sortiert);
  });

  it("mutiert nichts und ist deterministisch", () => {
    const a = feiertage(2030);
    const b = feiertage(2030);
    expect(a).toEqual(b);
  });
});
