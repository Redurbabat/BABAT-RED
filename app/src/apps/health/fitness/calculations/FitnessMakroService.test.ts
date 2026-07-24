import { describe, it, expect } from "vitest";
import { kcalAus, restKhG, makroSumme, skaliereMakro, fettImBand, restMakros, prozent } from "./FitnessMakroService";
import type { NutritionGoal } from "../models/fitness";

describe("FitnessMakroService", () => {
  it("kanonische kcal-Formel: 200 P / 518,75 KH / 125 F = 4000 kcal", () => {
    expect(kcalAus(200, 518.75, 125)).toBe(4000);
    expect(kcalAus(0, 0, 0)).toBe(0);
    expect(kcalAus(10, 20, 5)).toBe(10 * 4 + 20 * 4 + 5 * 9);
  });

  it("restKhG: bei 4000 kcal / 200 P / 125 F bleiben exakt 518,75 g KH", () => {
    expect(restKhG(4000, 200, 125)).toBe(518.75);
    // Gegenprobe: mit diesem KH-Wert ergibt die Formel wieder 4000
    expect(kcalAus(200, restKhG(4000, 200, 125), 125)).toBe(4000);
  });

  it("makroSumme summiert exakt und leitet kcal kanonisch ab (keine Drift)", () => {
    const s = makroSumme([
      { proteinG: 58, khG: 136, fettG: 22 },
      { proteinG: 38, khG: 146, fettG: 22 },
      { proteinG: 56, khG: 110, fettG: 34 },
      { proteinG: 48, khG: 120, fettG: 38, obstGemuese: 150 },
      { proteinG: 0, khG: 6.75, fettG: 9 },
    ]);
    expect(s.proteinG).toBe(200);
    expect(s.khG).toBeCloseTo(518.75, 10);
    expect(s.fettG).toBe(125);
    expect(s.kcal).toBeCloseTo(4000, 6);
    expect(s.obstGemuese).toBe(150);
  });

  it("makroSumme ohne obstGemuese lässt das Feld weg", () => {
    const s = makroSumme([{ proteinG: 10, khG: 10, fettG: 10 }]);
    expect(s.obstGemuese).toBeUndefined();
  });

  it("skaliereMakro halbiert/verdoppelt und hält die kcal konsistent", () => {
    const s = skaliereMakro({ proteinG: 40, khG: 60, fettG: 20 }, 0.5);
    expect(s).toEqual({ proteinG: 20, khG: 30, fettG: 10, kcal: kcalAus(20, 30, 10) });
    const d = skaliereMakro({ proteinG: 40, khG: 60, fettG: 20, obstGemuese: 100 }, 2);
    expect(d.obstGemuese).toBe(200);
  });

  it("fettImBand prüft das additive Zielband 120–130 g", () => {
    expect(fettImBand(125, 120, 130)).toBe(true);
    expect(fettImBand(120, 120, 130)).toBe(true);
    expect(fettImBand(130, 120, 130)).toBe(true);
    expect(fettImBand(119, 120, 130)).toBe(false);
    expect(fettImBand(131, 120, 130)).toBe(false);
    expect(fettImBand(200)).toBe(true); // ohne Band immer true
  });

  it("restMakros kann negativ werden (Überschreitung)", () => {
    const ziel = { kcal: 4000, proteinG: 200, fettG: 125, khG: 518.75 } as NutritionGoal;
    const r = restMakros(ziel, { proteinG: 210, khG: 500, fettG: 125, kcal: 4165 });
    expect(r.proteinG).toBe(-10);
    expect(r.khG).toBeCloseTo(18.75, 10);
    expect(r.kcal).toBe(-165);
  });

  it("prozent ist roh (ungekappt), div-by-zero-fest", () => {
    expect(prozent(50, 200)).toBe(25);
    expect(prozent(250, 200)).toBe(125); // nicht gekappt
    expect(prozent(10, 0)).toBe(0);
  });
});
