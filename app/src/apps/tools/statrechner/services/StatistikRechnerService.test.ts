import { describe, expect, it } from "vitest";
import { fmt, kennzahlen, parseZahlen } from "./StatistikRechnerService";

describe("parseZahlen", () => {
  it("zerlegt an Komma, Semikolon und Zeilenumbruch", () => {
    expect(parseZahlen("1, 2\n3;4")).toEqual([1, 2, 3, 4]);
  });

  it("behandelt das Komma als Trenner (nicht als Dezimalzeichen)", () => {
    expect(parseZahlen("1, 2, 3")).toEqual([1, 2, 3]);
  });

  it("verarbeitet Dezimalpunkte", () => {
    expect(parseZahlen("1.5 2.25")).toEqual([1.5, 2.25]);
  });

  it("verwirft ungültige (NaN) Werte", () => {
    expect(parseZahlen("1 abc 2 xx 3")).toEqual([1, 2, 3]);
  });

  it("liefert leeres Array bei leerem Text", () => {
    expect(parseZahlen("")).toEqual([]);
    expect(parseZahlen("   \n ")).toEqual([]);
  });

  it("verarbeitet negative Zahlen", () => {
    expect(parseZahlen("-1, -2.5, 3")).toEqual([-1, -2.5, 3]);
  });
});

describe("kennzahlen", () => {
  it("gibt null bei leerer Liste zurück", () => {
    expect(kennzahlen([])).toBeNull();
  });

  it("berechnet die Standardreihe korrekt", () => {
    const k = kennzahlen([2, 4, 4, 4, 5, 5, 7, 9]);
    expect(k).not.toBeNull();
    expect(k!.anzahl).toBe(8);
    expect(k!.summe).toBe(40);
    expect(k!.mittel).toBe(5);
    expect(k!.median).toBe(4.5);
    expect(k!.min).toBe(2);
    expect(k!.max).toBe(9);
    expect(k!.spannweite).toBe(7);
    expect(k!.modus).toEqual([4]);
    expect(k!.varianz).toBe(4); // mittlere quadratische Abweichung (÷n)
    expect(k!.standardabweichung).toBe(2);
  });

  it("berechnet Median bei ungerader Anzahl", () => {
    const k = kennzahlen([3, 1, 2]);
    expect(k!.median).toBe(2);
  });

  it("setzt Varianz/Standardabweichung bei einem Wert auf 0", () => {
    const k = kennzahlen([42]);
    expect(k!.varianz).toBe(0);
    expect(k!.standardabweichung).toBe(0);
    expect(k!.median).toBe(42);
    expect(k!.q1).toBe(42);
    expect(k!.q3).toBe(42);
  });

  it("liefert leeren Modus wenn alle Häufigkeiten 1 sind", () => {
    const k = kennzahlen([1, 2, 3, 4]);
    expect(k!.modus).toEqual([]);
  });

  it("liefert mehrere Modus-Werte bei Gleichstand", () => {
    const k = kennzahlen([1, 1, 2, 2, 3]);
    expect(k!.modus).toEqual([1, 2]);
  });

  it("berechnet Quartile per linearer Interpolation", () => {
    const k = kennzahlen([1, 2, 3, 4, 5]);
    // pos_q1 = 4*0.25 = 1 -> Wert[1] = 2 ; pos_q3 = 4*0.75 = 3 -> Wert[3] = 4
    expect(k!.q1).toBe(2);
    expect(k!.q3).toBe(4);
  });
});

describe("fmt", () => {
  it("formatiert mit Standard von 3 Nachkommastellen", () => {
    expect(fmt(1.23456)).toBe("1.235");
  });

  it("respektiert die übergebene Nachkommastellenzahl", () => {
    expect(fmt(1.23456, 1)).toBe("1.2");
    expect(fmt(5, 0)).toBe("5");
  });
});
