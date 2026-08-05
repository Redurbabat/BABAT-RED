import { describe, it, expect } from "vitest";
import {
  alkoholGramm,
  promille,
  promilleNach,
  abbauZeitStunden,
  fmt,
} from "./PromilleService";

describe("alkoholGramm", () => {
  it("500 ml Bier mit 5 %", () => {
    expect(alkoholGramm(500, 5)).toBeCloseTo(19.725, 2);
  });
  it("0 ml -> 0", () => {
    expect(alkoholGramm(0, 5)).toBe(0);
  });
  it("negatives ml -> 0", () => {
    expect(alkoholGramm(-100, 5)).toBe(0);
  });
  it("ungültig (NaN) -> NaN", () => {
    expect(alkoholGramm(NaN, 5)).toBeNaN();
  });
});

describe("promille", () => {
  it("19.725 g, 80 kg, männlich", () => {
    expect(promille(19.725, 80, "m")).toBeCloseTo(0.3625, 3);
  });
  it("gleiche Menge bei Frau höher", () => {
    expect(promille(19.725, 80, "w")).toBeGreaterThan(promille(19.725, 80, "m"));
  });
  it("Gewicht 0 -> NaN", () => {
    expect(promille(20, 0, "m")).toBeNaN();
  });
  it("negativer Alkoholwert -> NaN", () => {
    expect(promille(-5, 80, "m")).toBeNaN();
  });
  it("NaN-Eingabe -> NaN", () => {
    expect(promille(NaN, 80, "m")).toBeNaN();
  });
});

describe("promilleNach", () => {
  it("1.0 ‰ nach 2 h", () => {
    expect(promilleNach(1.0, 2)).toBeCloseTo(0.7, 6);
  });
  it("0.2 ‰ nach 2 h -> 0 (nie unter 0)", () => {
    expect(promilleNach(0.2, 2)).toBe(0);
  });
  it("negative Stunden werden nicht als Zuwachs gewertet", () => {
    expect(promilleNach(1.0, -5)).toBe(1.0);
  });
  it("NaN-Eingabe -> NaN", () => {
    expect(promilleNach(NaN, 2)).toBeNaN();
  });
});

describe("abbauZeitStunden", () => {
  it("1.5 ‰ -> 10 h", () => {
    expect(abbauZeitStunden(1.5)).toBeCloseTo(10, 6);
  });
  it("0 ‰ -> 0", () => {
    expect(abbauZeitStunden(0)).toBe(0);
  });
  it("negativer Wert -> 0", () => {
    expect(abbauZeitStunden(-1)).toBe(0);
  });
  it("NaN -> NaN", () => {
    expect(abbauZeitStunden(NaN)).toBeNaN();
  });
});

describe("fmt", () => {
  it("Standard 2 Nachkommastellen", () => {
    expect(fmt(0.3625)).toBe("0.36");
  });
  it("eigene Nachkommastellen", () => {
    expect(fmt(1.5, 1)).toBe("1.5");
  });
  it("NaN -> Strich", () => {
    expect(fmt(NaN)).toBe("–");
  });
});
