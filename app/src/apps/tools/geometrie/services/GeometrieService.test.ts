import { describe, expect, it } from "vitest";
import { rechteck, kreis, dreieck, trapez, pythagoras, quader, zylinder, r2 } from "./GeometrieService";

describe("GeometrieService", () => {
  it("rechteck Fläche + Umfang", () => {
    expect(rechteck(4, 3)).toEqual({ flaeche: 12, umfang: 14 });
    expect(rechteck(-1, 3)).toBeNull();
  });

  it("kreis über Pi", () => {
    const k = kreis(2)!;
    expect(k.flaeche).toBeCloseTo(Math.PI * 4, 9);
    expect(k.umfang).toBeCloseTo(4 * Math.PI, 9);
  });

  it("dreieck 3-4-5 rechtwinklig, Fläche 6", () => {
    const d = dreieck(3, 4, 5)!;
    expect(d.flaeche).toBeCloseTo(6, 9);
    expect(d.umfang).toBe(12);
    expect(d.rechtwinklig).toBe(true);
    expect(dreieck(1, 1, 5)).toBeNull(); // Dreiecksungleichung
  });

  it("trapez", () => {
    expect(trapez(6, 4, 3)).toBe(15);
  });

  it("pythagoras: Hypotenuse und Kathete", () => {
    expect(pythagoras(3, 4, 0)).toEqual({ seite: "c", wert: 5 });
    expect(pythagoras(0, 4, 5)).toEqual({ seite: "a", wert: 3 });
    expect(pythagoras(3, 4, 5)).toBeNull();     // nichts fehlt
    expect(pythagoras(0, 5, 4)).toBeNull();     // Hypotenuse < Kathete
  });

  it("quader + zylinder", () => {
    expect(quader(2, 3, 4)).toEqual({ volumen: 24, oberflaeche: 52 });
    const z = zylinder(1, 10)!;
    expect(z.volumen).toBeCloseTo(Math.PI * 10, 9);
    expect(z.oberflaeche).toBeCloseTo(2 * Math.PI * 11, 9);
  });

  it("r2 rundet", () => {
    expect(r2(3.14159)).toBe(3.14);
    expect(r2(2.5, 0)).toBe(3);
  });
});
