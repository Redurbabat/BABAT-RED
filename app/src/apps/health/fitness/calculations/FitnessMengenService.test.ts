import { describe, it, expect } from "vitest";
import { packungen, umrechne, zuGramm, zuMl, kompatibel } from "./FitnessMengenService";

describe("FitnessMengenService — Verpackungsrundung", () => {
  it("1700 g Reis @ 1000 g → 2 Packungen, 2000 g gekauft, 300 g Überschuss", () => {
    const r = packungen(1700, 1000);
    expect(r.gueltig).toBe(true);
    expect(r.nochZuKaufenMenge).toBe(1700);
    expect(r.packungen).toBe(2);
    expect(r.gekaufteMenge).toBe(2000);
    expect(r.ueberschuss).toBe(300);
  });

  it("zieht vorhandenen Vorrat ab, bevor gerundet wird", () => {
    const r = packungen(1700, 1000, 500); // benötigt netto 1200
    expect(r.nochZuKaufenMenge).toBe(1200);
    expect(r.packungen).toBe(2);
    expect(r.ueberschuss).toBe(800);
  });

  it("reservierter Vorrat ist gebunden (verfügbar = vorhanden − reserviert)", () => {
    const r = packungen(1700, 1000, 500, 200); // verfügbar 300 → netto 1400
    expect(r.nochZuKaufenMenge).toBe(1400);
    expect(r.packungen).toBe(2);
    expect(r.ueberschuss).toBe(600);
  });

  it("genug Vorrat → nichts zu kaufen, kein Überschuss", () => {
    const r = packungen(500, 250, 800);
    expect(r.nochZuKaufenMenge).toBe(0);
    expect(r.packungen).toBe(0);
    expect(r.gekaufteMenge).toBe(0);
    expect(r.ueberschuss).toBe(0);
  });

  it("exakte Vielfache erzeugen keinen Überschuss", () => {
    const r = packungen(2000, 1000);
    expect(r.packungen).toBe(2);
    expect(r.ueberschuss).toBe(0);
  });

  it("ungültige Packungsgröße (0/negativ) → gueltig:false ohne erfundene Werte", () => {
    const r = packungen(1700, 0);
    expect(r.gueltig).toBe(false);
    expect(r.nochZuKaufenMenge).toBe(1700);
    expect(r.packungen).toBe(0);
    expect(r.gekaufteMenge).toBe(0);
    expect(packungen(1700, -5).gueltig).toBe(false);
  });
});

describe("FitnessMengenService — Einheiten", () => {
  it("rechnet innerhalb einer Dimension korrekt um", () => {
    expect(umrechne(1.5, "kg", "g")).toBe(1500);
    expect(zuGramm(2, "kg")).toBe(2000);
    expect(umrechne(2000, "g", "kg")).toBe(2);
    expect(zuMl(1, "l")).toBe(1000);
    expect(umrechne(50, "cl", "ml")).toBe(500);
  });

  it("groß-/kleinschreibungs- und leerzeichen-tolerant", () => {
    expect(umrechne(1, " KG ", "g")).toBe(1000);
  });

  it("inkompatible Einheiten → null (kein Fehlwert)", () => {
    expect(umrechne(100, "g", "ml")).toBeNull();
    expect(zuGramm(1, "l")).toBeNull();
    expect(umrechne(1, "stk", "g")).toBeNull();
    expect(umrechne(1, "unbekannt", "g")).toBeNull();
  });

  it("kompatibel erkennt gleiche Dimension", () => {
    expect(kompatibel("g", "kg")).toBe(true);
    expect(kompatibel("ml", "l")).toBe(true);
    expect(kompatibel("g", "ml")).toBe(false);
  });
});
