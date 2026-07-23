import { describe, expect, it } from "vitest";
import { generiereAufgabe, pruefe, punkteFuer, type Rng, type Stufe } from "./KopfrechnenService";

function fakeRng(werte: number[]): Rng { let i = 0; return () => werte[i++ % werte.length]; }

describe("KopfrechnenService", () => {
  it("Stufe 1: Ergebnis nie negativ, Lösung stimmt", () => {
    for (const seed of [0, 0.3, 0.6, 0.99]) {
      const a = generiereAufgabe(1, fakeRng([seed, 0.5, 0.5]));
      expect(a.loesung).toBeGreaterThanOrEqual(0);
      const erwartet = a.op === "+" ? a.a + a.b : a.a - a.b;
      expect(a.loesung).toBe(erwartet);
    }
  });

  it("Division ist immer aufgehend (Stufe 3)", () => {
    // w in [0.35,0.7) → Division
    const a = generiereAufgabe(3, fakeRng([0.5, 0.4, 0.6]));
    if (a.op === "÷") {
      expect(a.a % a.b).toBe(0);
      expect(a.a / a.b).toBe(a.loesung);
    }
  });

  it("Aufgabe-Text und Multiplikation stimmen (Stufe 2)", () => {
    const a = generiereAufgabe(2, fakeRng([0.9, 0.9, 0.9])); // × Zweig
    expect(a.text).toBe(`${a.a} ${a.op} ${a.b}`);
    if (a.op === "×") expect(a.loesung).toBe(a.a * a.b);
  });

  it("pruefe akzeptiert Zahl und String, Komma", () => {
    const a = { a: 6, b: 7, op: "×" as const, loesung: 42, text: "6 × 7" };
    expect(pruefe(a, 42)).toBe(true);
    expect(pruefe(a, "42")).toBe(true);
    expect(pruefe(a, 43)).toBe(false);
    expect(pruefe(a, "")).toBe(false);
  });

  it("punkteFuer skaliert mit Stufe und Serie (gedeckelt)", () => {
    expect(punkteFuer(1, 0)).toBe(1);
    expect(punkteFuer(3, 2)).toBe(9);
    expect(punkteFuer(2 as Stufe, 50)).toBe(2 * 11); // Serie auf 10 gedeckelt
  });

  it("alle Stufen liefern gültige Aufgaben über viele Seeds", () => {
    for (const stufe of [1, 2, 3] as Stufe[]) {
      for (let s = 0; s < 20; s++) {
        const a = generiereAufgabe(stufe, fakeRng([s / 20, (s * 7 % 20) / 20, (s * 3 % 20) / 20]));
        expect(Number.isFinite(a.loesung)).toBe(true);
        expect(a.text).toContain(a.op);
      }
    }
  });
});
