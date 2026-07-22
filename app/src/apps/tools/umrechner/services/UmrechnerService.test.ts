import { describe, expect, it } from "vitest";
import { KATEGORIEN, kategorieVonId, umrechne, formatWert } from "./UmrechnerService";

describe("UmrechnerService", () => {
  it("Kategorien haben eindeutige Ids und Einheiten", () => {
    expect(new Set(KATEGORIEN.map((k) => k.id)).size).toBe(KATEGORIEN.length);
    for (const k of KATEGORIEN) {
      expect(k.einheiten.length).toBeGreaterThanOrEqual(3);
      expect(new Set(k.einheiten.map((e) => e.id)).size).toBe(k.einheiten.length);
      expect(k.einheiten.some((e) => e.faktor === 1)).toBe(true); // Basiseinheit vorhanden
    }
  });

  it("Fläche: 1 ha = 10'000 m²", () => {
    const r = umrechne("flaeche", 1, "ha");
    expect(r.find((e) => e.id === "m2")!.wert).toBeCloseTo(10_000, 6);
    expect(r.find((e) => e.id === "a")!.wert).toBeCloseTo(100, 6);
  });

  it("Datenmengen: 1 GB = 1024 MB = 1'073'741'824 Byte", () => {
    const r = umrechne("daten", 1, "gb");
    expect(r.find((e) => e.id === "mb")!.wert).toBeCloseTo(1024, 6);
    expect(r.find((e) => e.id === "b")!.wert).toBe(1024 ** 3);
  });

  it("Kochen: 1 EL = 3 TL", () => {
    const r = umrechne("kochen", 1, "el");
    expect(r.find((e) => e.id === "tl")!.wert).toBeCloseTo(3, 6);
  });

  it("Energie: 1 kWh = 3'600'000 J = 860 kcal (~)", () => {
    const r = umrechne("energie", 1, "kwh");
    expect(r.find((e) => e.id === "j")!.wert).toBeCloseTo(3_600_000, 3);
    expect(r.find((e) => e.id === "kcal")!.wert).toBeCloseTo(860.42, 1);
  });

  it("ungültige Eingabe → leer", () => {
    expect(umrechne("flaeche", NaN, "m2")).toEqual([]);
    expect(umrechne("flaeche", 1, "gibtsnicht")).toEqual([]);
  });

  it("kategorieVonId fällt zurück; formatWert klein/gross", () => {
    expect(kategorieVonId("nope").id).toBe(KATEGORIEN[0].id);
    expect(formatWert(0.0000005)).toMatch(/e-/);
    expect(formatWert(1234.5)).toContain("1");
  });
});
