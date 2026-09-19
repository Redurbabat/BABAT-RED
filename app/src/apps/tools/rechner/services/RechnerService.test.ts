import { describe, expect, it } from "vitest";
import {
  prozentVon, prozentAnteil, prozentAenderung, mwstAufschlag, mwstHerausrechnen,
  rabatt, dreisatz, bmi, trinkgeld, zins, temperatur, geschwindigkeit, zeitdifferenz, roemisch,
} from "./RechnerService";

describe("RechnerService", () => {
  it("Prozent von", () => { expect(prozentVon(20, 200)).toMatch(/= 40/); });
  it("Prozent-Anteil", () => { expect(prozentAnteil(25, 200)).toMatch(/12.5 %/); });
  it("Prozent-Änderung Zunahme/Abnahme", () => {
    expect(prozentAenderung(100, 150)).toMatch(/\+50 % \(Zunahme\)/);
    expect(prozentAenderung(200, 150)).toMatch(/-25 % \(Abnahme\)/);
  });
  it("MwSt Aufschlag/herausrechnen (8.1 %)", () => {
    expect(mwstAufschlag(100, 8.1)).toMatch(/Brutto 108.1/);
    expect(mwstHerausrechnen(108.1, 8.1)).toMatch(/Netto 100/);
  });
  it("Rabatt", () => { expect(rabatt(200, 25)).toMatch(/Endpreis 150/); });
  it("Dreisatz", () => { expect(dreisatz(2, 10, 6)).toMatch(/6 → 30/); });
  it("BMI + Kategorie", () => { expect(bmi(80, 180)).toMatch(/24.7 kg\/m² → Normalgewicht/); });
  it("Trinkgeld pro Person", () => { expect(trinkgeld(100, 10, 2)).toMatch(/pro Person \(2\): 55/); });
  it("Zins einfach + Zinseszins", () => {
    const r = zins(1000, 5, 2);
    expect(r).toMatch(/Einfacher Zins: 100/);      // 1000*0.05*2
    // ICU versions use either a straight or typographic Swiss grouping mark.
    expect(r).toMatch(/Zinseszins: Endkapital 1['’]?102\.5/); // 1000*1.05^2
  });
  it("Temperatur 100 °C", () => { expect(temperatur(100, "c")).toMatch(/212 °F = 373.15 K/); });
  it("Geschwindigkeit 36 km/h = 10 m/s", () => { expect(geschwindigkeit(36, "kmh")).toMatch(/10 m\/s/); });
  it("Zeitdifferenz Tage", () => { expect(zeitdifferenz("2026-01-01", "2026-01-08")).toMatch(/^7 Tage/); });
  it("Römische Zahl", () => {
    expect(roemisch(2024)).toMatch(/MMXXIV/);
    expect(roemisch(4000)).toMatch(/1 bis 3999/);
  });
});
