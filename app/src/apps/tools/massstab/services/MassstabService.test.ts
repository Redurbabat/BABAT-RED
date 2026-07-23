import { describe, expect, it } from "vitest";
import {
  fmt,
  gefaelleProzent,
  gradZuProzent,
  hoeheAusProzent,
  planZuReal,
  prozentZuGrad,
  realZuPlan,
} from "./MassstabService";

describe("planZuReal", () => {
  it("rechnet Plan-Länge in reale Länge (2 cm bei 1:50 = 100)", () => {
    expect(planZuReal(2, 50)).toBe(100);
  });
  it("liefert 0 bei Plan-Länge 0", () => {
    expect(planZuReal(0, 50)).toBe(0);
  });
});

describe("realZuPlan", () => {
  it("rechnet reale Länge in Plan-Länge (100 bei 1:50 = 2)", () => {
    expect(realZuPlan(100, 50)).toBe(2);
  });
  it("liefert NaN bei Nenner 0", () => {
    expect(Number.isNaN(realZuPlan(100, 0))).toBe(true);
  });
});

describe("gefaelleProzent", () => {
  it("rechnet Gefälle in Prozent (3 auf 60 = 5 %)", () => {
    expect(gefaelleProzent(3, 60)).toBe(5);
  });
  it("liefert NaN bei Länge 0", () => {
    expect(Number.isNaN(gefaelleProzent(3, 0))).toBe(true);
  });
});

describe("prozentZuGrad", () => {
  it("100 % entspricht ~45 Grad", () => {
    expect(prozentZuGrad(100)).toBeCloseTo(45);
  });
  it("0 % entspricht 0 Grad", () => {
    expect(prozentZuGrad(0)).toBe(0);
  });
});

describe("gradZuProzent", () => {
  it("45 Grad entspricht ~100 %", () => {
    expect(gradZuProzent(45)).toBeCloseTo(100);
  });
  it("0 Grad entspricht 0 %", () => {
    expect(gradZuProzent(0)).toBeCloseTo(0);
  });
});

describe("hoeheAusProzent", () => {
  it("60 m bei 5 % ergibt 3 m Höhe", () => {
    expect(hoeheAusProzent(60, 5)).toBe(3);
  });
});

describe("fmt", () => {
  it("formatiert mit Standard-Nachkommastellen", () => {
    expect(fmt(100)).toBe("100");
  });
  it("begrenzt die Nachkommastellen", () => {
    expect(fmt(2.3456, 1)).toBe("2.3");
  });
});
