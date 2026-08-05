import { describe, it, expect } from "vitest";
import { einRepMax, prozentTabelle, scheibenProSeite, fmt } from "./KraftService";

describe("einRepMax", () => {
  it("epley schätzt 100kg x 5 auf ~116.67", () => {
    expect(einRepMax(100, 5, "epley")).toBeCloseTo(116.67, 2);
  });
  it("brzycki schätzt 100kg x 5 auf 112.5", () => {
    expect(einRepMax(100, 5, "brzycki")).toBeCloseTo(112.5, 2);
  });
  it("gibt bei 1 Wiederholung das Gewicht selbst zurück", () => {
    expect(einRepMax(80, 1, "epley")).toBe(80);
    expect(einRepMax(80, 1, "brzycki")).toBe(80);
  });
  it("ist NaN bei ungültigem Gewicht", () => {
    expect(einRepMax(0, 5, "epley")).toBeNaN();
    expect(einRepMax(-10, 5, "epley")).toBeNaN();
  });
  it("ist NaN bei zu wenig Wiederholungen", () => {
    expect(einRepMax(100, 0, "epley")).toBeNaN();
  });
  it("ist NaN bei brzycki mit r >= 37", () => {
    expect(einRepMax(100, 37, "brzycki")).toBeNaN();
    expect(einRepMax(100, 40, "brzycki")).toBeNaN();
  });
});

describe("prozentTabelle", () => {
  it("startet bei 100 % und hat 11 Zeilen", () => {
    const t = prozentTabelle(100);
    expect(t[0]).toEqual({ prozent: 100, gewicht: 100 });
    expect(t).toHaveLength(11);
  });
  it("endet bei 50 %", () => {
    const t = prozentTabelle(100);
    expect(t[t.length - 1]).toEqual({ prozent: 50, gewicht: 50 });
  });
  it("rundet Gewicht auf 0.5", () => {
    const t = prozentTabelle(101);
    expect(t[1]).toEqual({ prozent: 95, gewicht: 96 }); // 95.95 -> 96
  });
  it("ist leer bei ungültigem 1RM", () => {
    expect(prozentTabelle(0)).toEqual([]);
    expect(prozentTabelle(-5)).toEqual([]);
  });
});

describe("scheibenProSeite", () => {
  it("summiert für 100kg (Stange 20) zu 40 pro Seite", () => {
    const s = scheibenProSeite(100, 20, [25, 20, 15, 10, 5, 2.5, 1.25]);
    const summe = s.reduce((a, b) => a + b, 0);
    expect(summe).toBeCloseTo(40, 5);
  });
  it("ist leer wenn Ziel = Stange", () => {
    expect(scheibenProSeite(20, 20, [25, 20, 15, 10, 5, 2.5, 1.25])).toEqual([]);
  });
  it("ist leer wenn Ziel < Stange", () => {
    expect(scheibenProSeite(10, 20, [25, 20, 15, 10, 5, 2.5, 1.25])).toEqual([]);
  });
  it("ignoriert nicht exakt passenden Rest", () => {
    // (61-20)/2 = 20.5 pro Seite; mit [20] -> nur eine 20er, 0.5 Rest ignoriert
    expect(scheibenProSeite(61, 20, [20])).toEqual([20]);
  });
  it("wählt greedy absteigend", () => {
    // (65-20)/2 = 22.5 -> 20 + 2.5
    expect(scheibenProSeite(65, 20, [2.5, 20, 5])).toEqual([20, 2.5]);
  });
});

describe("fmt", () => {
  it("formatiert eine Zahl", () => {
    expect(typeof fmt(1234.5)).toBe("string");
  });
  it("gibt Strich bei ungültiger Zahl", () => {
    expect(fmt(NaN)).toBe("–");
  });
});
