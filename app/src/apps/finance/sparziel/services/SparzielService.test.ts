import { describe, expect, it } from "vitest";
import { endkapital, rateFuerZiel, monateBisZiel, eingezahlt, dauerText } from "./SparzielService";

describe("SparzielService", () => {
  it("endkapital ohne Zins = Start + Raten", () => {
    expect(endkapital(1000, 100, 12, 0)).toBe(1000 + 1200);
  });

  it("endkapital mit Zins wächst über die Einzahlungen", () => {
    const e = endkapital(0, 100, 12, 12); // 1 %/Monat
    expect(e).toBeGreaterThan(1200);
    expect(e).toBeCloseTo(1268.25, 1); // 100*((1.01^12−1)/0.01)
  });

  it("rateFuerZiel invertiert endkapital (ohne Zins)", () => {
    const rate = rateFuerZiel(2200, 1000, 12, 0)!;
    expect(rate).toBeCloseTo(100, 6);
    expect(endkapital(1000, rate, 12, 0)).toBeCloseTo(2200, 6);
  });

  it("rateFuerZiel invertiert endkapital (mit Zins)", () => {
    const rate = rateFuerZiel(5000, 500, 24, 6)!;
    expect(endkapital(500, rate, 24, 6)).toBeCloseTo(5000, 2);
  });

  it("rateFuerZiel = 0 wenn Startkapital reicht; null bei 0 Monaten", () => {
    expect(rateFuerZiel(1000, 2000, 12, 0)).toBe(0);
    expect(rateFuerZiel(1000, 0, 0, 0)).toBeNull();
  });

  it("monateBisZiel simuliert korrekt", () => {
    expect(monateBisZiel(2200, 1000, 100, 0)).toBe(12);
    expect(monateBisZiel(1000, 1000, 0, 0)).toBe(0);       // schon erreicht
    expect(monateBisZiel(1e9, 0, 1, 0)).toBeNull();        // nie in 100 Jahren
  });

  it("eingezahlt + dauerText", () => {
    expect(eingezahlt(1000, 100, 12)).toBe(2200);
    expect(dauerText(27)).toBe("2 Jahre 3 Monate");
    expect(dauerText(1)).toBe("1 Monat");
    expect(dauerText(0)).toBe("0 Monate");
  });
});
