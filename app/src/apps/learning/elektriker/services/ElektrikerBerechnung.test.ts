import { describe, it, expect } from "vitest";
import {
  calcOhm, calcLeistung, calcSpfall, calcKabel, calcSicherung, calcReihe,
  pruefeFormelAntwort, neueFormelAufgabe, simValidate,
} from "./ElektrikerService";

const N = NaN;

describe("calcOhm", () => {
  it("U aus R und I", () => { expect(calcOhm(N, 2, 10)).toContain("20.000 V"); });
  it("I aus U und R", () => { expect(calcOhm(230, N, 46)).toContain("5.000 A"); });
  it("R aus U und I", () => { expect(calcOhm(24, 2, N)).toContain("12.000 Ω"); });
  it("zu wenig Werte", () => { expect(calcOhm(N, N, 10)).toContain("2 Werte"); });
});

describe("calcLeistung", () => {
  it("P = U × I", () => { expect(calcLeistung(230, 2, N, N)).toContain("460.0 W"); });
  it("I = P / U", () => { expect(calcLeistung(230, N, 460, N)).toContain("2.000 A"); });
  it("nichts → Hinweis", () => { expect(calcLeistung(N, N, N, N)).toContain("mindestens 2"); });
});

describe("calcSpfall", () => {
  it("ok bei geringem Fall", () => {
    const r = calcSpfall(10, 10, 2.5, 230, 0.02)!;
    expect(r.dU).toBeCloseTo(1.6, 3);
    expect(r.ok).toBe(true);
    expect(r.empfehlung).toBeNull();
  });
  it("nicht ok → grössere Empfehlung", () => {
    const r = calcSpfall(100, 20, 1.5, 230, 0.0178)!;
    expect(r.ok).toBe(false);
    expect(r.dUPct).toBeGreaterThan(3);
    expect(typeof r.empfehlung).toBe("number");
  });
  it("fehlende Werte → null", () => { expect(calcSpfall(N, 10, 2.5, 230, 0.02)).toBeNull(); });
});

describe("calcKabel", () => {
  it("empfiehlt Standard-Querschnitt ≥ berechnet", () => {
    const r = calcKabel(16, 25, 230, 3)!;
    expect(r.dUmax).toBeCloseTo(6.9, 3);
    expect(r.empfehlung).toBe(2.5);
    expect(r.empfehlung).toBeGreaterThanOrEqual(r.berechnet);
  });
  it("fehlende Werte → null", () => { expect(calcKabel(N, 25, 230, 3)).toBeNull(); });
});

describe("calcSicherung", () => {
  it("wählt LS ≥ 1.25 × Betriebsstrom", () => {
    const r = calcSicherung(2300, 230, 1, 1)!;
    expect(r.betriebsstrom).toBeCloseTo(10, 3);
    expect(r.ls).toBe(13); // erster ≥ 12.5
    expect(r.querschnitt).toBe("2.5");
  });
  it("grössere Last → grösserer Querschnitt", () => {
    expect(calcSicherung(3680, 230, 1, 1)!.querschnitt).toBe("4"); // ls 20
  });
  it("ohne P → null", () => { expect(calcSicherung(N, 230, 1, 1)).toBeNull(); });
});

describe("calcReihe", () => {
  it("Reihe: Summe + Teilspannungen", () => {
    const r = calcReihe("10, 20, 30", 12, "reihe")!;
    expect(r.Rges).toBe(60);
    expect(r.Iges).toBeCloseTo(0.2, 5);
    expect(r.teilWerte).toContain("U1");
  });
  it("Parallel: zwei gleiche → Hälfte", () => {
    const r = calcReihe("10 10", N, "parallel")!;
    expect(r.Rges).toBeCloseTo(5, 5);
    expect(r.Iges).toBeNull();
  });
  it("Parallel mit U → Teilströme je Zweig", () => {
    const r = calcReihe("20, 20", 12, "parallel")!;
    expect(r.Rges).toBeCloseTo(10, 5);
    expect(r.Iges).toBeCloseTo(1.2, 5);
    expect(r.teilWerte).toContain("I1");
  });
  it("filtert 0 und negative Widerstände heraus", () => {
    const r = calcReihe("0, -5, 10", N, "reihe")!;
    expect(r.Rges).toBe(10); // nur der gültige 10-Ω-Wert bleibt
  });
  it("keine Zahlen → null", () => { expect(calcReihe("abc", 12, "reihe")).toBeNull(); });
  it("nur ungültige/nicht-positive Werte → null", () => {
    expect(calcReihe("0, -3", 12, "reihe")).toBeNull();
  });
});

describe("Formeltrainer", () => {
  it("neueFormelAufgabe liefert vollständige Aufgabe, deren Lösung sich prüfen lässt", () => {
    const a = neueFormelAufgabe();
    expect(a.thema.length).toBeGreaterThan(0);
    expect(a.frage.length).toBeGreaterThan(0);
    expect(typeof a.loesung).toBe("number");
    expect(pruefeFormelAntwort(a, a.loesung)).toBe(true);
  });
  it("pruefeFormelAntwort: 1 % Toleranz, NaN abgelehnt", () => {
    const a = { thema: "t", frage: "f", einheit: "V", loesung: 100, weg: "" };
    expect(pruefeFormelAntwort(a, 100)).toBe(true);
    expect(pruefeFormelAntwort(a, 100.5)).toBe(true);   // 0.5 ≤ 1
    expect(pruefeFormelAntwort(a, 102)).toBe(false);    // 2 > 1
    expect(pruefeFormelAntwort(a, NaN)).toBe(false);
  });
  it("Mindesttoleranz 0.01 bei Lösung 0", () => {
    const a = { thema: "t", frage: "f", einheit: "", loesung: 0, weg: "" };
    expect(pruefeFormelAntwort(a, 0.005)).toBe(true);
    expect(pruefeFormelAntwort(a, 0.02)).toBe(false);
  });
});

describe("simValidate", () => {
  it("leeres Feld", () => {
    const r = simValidate({});
    expect(r.leer).toBe(true);
    expect(r.ok).toBe(false);
  });
  it("Lampe ohne FI → Personenschutz-Tipp", () => {
    const r = simValidate({ 0: "ls", 1: "leitung", 2: "lampe", 3: "schalter" });
    expect(r.ok).toBe(false);
    expect(r.tipps.some((t) => t.includes("FI"))).toBe(true);
    expect(r.count).toBe(4);
  });
  it("vollständige Schaltung → ok, keine Tipps", () => {
    const r = simValidate({ 0: "ls", 1: "fi", 2: "leitung", 3: "schalter", 4: "lampe" });
    expect(r.ok).toBe(true);
    expect(r.tipps.length).toBe(0);
  });
  it("Lampe mit FI aber ohne Schalter → Schalter-Tipp", () => {
    const r = simValidate({ 0: "ls", 1: "fi", 2: "lampe", 3: "leitung" });
    expect(r.ok).toBe(false);
    expect(r.tipps.some((t) => t.includes("Schalter"))).toBe(true);
  });
  it("fehlende Leitung → Verbindungs-Tipp", () => {
    const r = simValidate({ 0: "ls", 1: "fi", 2: "lampe", 3: "schalter" });
    expect(r.tipps.some((t) => t.includes("Leitungen"))).toBe(true);
  });
  it("Steckdose ohne FI → Personenschutz-Tipp (nicht nur Lampe löst aus)", () => {
    const r = simValidate({ 0: "ls", 1: "leitung", 2: "steckdose" });
    expect(r.tipps.some((t) => t.includes("FI"))).toBe(true);
  });
  it("zählt nur eindeutige Bauteil-Arten in der Auflistung", () => {
    const r = simValidate({ 0: "leitung", 1: "leitung", 2: "ls" });
    expect(r.count).toBe(3); // 3 Zellen belegt …
    expect(r.bauteile.split(", ").length).toBe(2); // … aber 2 Arten
  });
});

import { calcDrehstrom, calcEnergiekosten, calcTrafo, calcWirkungsgrad } from "./ElektrikerService";

describe("neue Rechner (Welle Elektro)", () => {
  it("⚡ Drehstrom P = √3·U·I·cosφ", () => {
    // 400 V, 10 A, cosφ 1 → P ≈ 6928 W
    const r = calcDrehstrom(400, 10, 1);
    expect(r).toMatch(/6928/);
    expect(calcDrehstrom(NaN, 10, 1)).toMatch(/eingeben/);
  });
  it("💶 Energiekosten: 1000 W, 4 h/Tag, 0.30 → 4 kWh/Tag, 1.20/Tag", () => {
    const r = calcEnergiekosten(1000, 4, 0.30);
    expect(r).toMatch(/4\.00 kWh\/Tag/);
    expect(r).toMatch(/1\.20\/Tag/);
  });
  it("🔁 Transformator: U1=230,U2=12,N1=1000 → N2≈52", () => {
    expect(calcTrafo(230, 12, 1000, NaN)).toMatch(/N2 = .* = 52/);
    expect(calcTrafo(230, 12, 1000, 52)).toMatch(/genau 3/);
  });
  it("📊 Wirkungsgrad η = Pab/Pzu", () => {
    expect(calcWirkungsgrad(1000, 850)).toMatch(/85\.0 %/);
    expect(calcWirkungsgrad(0, 100)).toMatch(/eingeben/);
  });
});

import { calcLeiterwiderstand, calcKompensation, calcMotorstrom, calcBeleuchtung } from "./ElektrikerService";

describe("weitere Elektro-Rechner (Welle 2)", () => {
  it("🔩 Leiterwiderstand R = ρ·L/A: Cu 100 m 1.5 mm² → ~1.1467 Ω", () => {
    expect(calcLeiterwiderstand(0.0172, 100, 1.5)).toMatch(/1\.146/);
  });
  it("🌀 Motorstrom: 4000 W, 400 V, 0.85, 0.9 → ~7.5 A", () => {
    const r = calcMotorstrom(4000, 400, 0.85, 0.9);
    expect(r).toMatch(/7\.5[0-9]? A/);
  });
  it("🔆 Beleuchtung: 500 lx, 20 m², 3000 lm → aufgerundete Leuchtenzahl", () => {
    const r = calcBeleuchtung(500, 20, 3000, 0.8);
    // n = (500*20)/(3000*0.6*0.8) = 10000/1440 = 6.94 → 7
    expect(r).toMatch(/= 7 Stück/);
  });
  it("🧲 Kompensation liefert Qc > 0 bei Verbesserung des cos φ", () => {
    const r = calcKompensation(10000, 0.7, 0.95, 400, 50);
    expect(r).toMatch(/var/);
    expect(r).toMatch(/µF/);
    expect(calcKompensation(10000, 1.5, 0.95, 400, 50)).toMatch(/zwischen 0 und 1/);
  });
});
