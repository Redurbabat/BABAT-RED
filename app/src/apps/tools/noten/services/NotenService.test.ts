import { describe, expect, it } from "vitest";

import {
  NOTEN,
  frequenzZuNote,
  noteZuFrequenz,
  transponiere,
} from "./NotenService";

describe("noteZuFrequenz", () => {
  it("A4 = 440 Hz", () => {
    expect(noteZuFrequenz("A4")).toBeCloseTo(440, 6);
  });
  it("A5 = 880 Hz (Oktave höher)", () => {
    expect(noteZuFrequenz("A5")).toBeCloseTo(880, 6);
  });
  it("C4 ≈ 261.6256 Hz", () => {
    expect(noteZuFrequenz("C4")).toBeCloseTo(261.6256, 3);
  });
  it("A3 = 220 Hz (Oktave tiefer)", () => {
    expect(noteZuFrequenz("A3")).toBeCloseTo(220, 6);
  });
  it("versteht #-Vorzeichen (C#3)", () => {
    expect(noteZuFrequenz("C#3")).toBeCloseTo(138.5913, 3);
  });
  it("versteht b-Vorzeichen (Db4 = C#4)", () => {
    expect(noteZuFrequenz("Db4")).toBeCloseTo(noteZuFrequenz("C#4")!, 6);
  });
  it("versteht Kleinbuchstaben (a4)", () => {
    expect(noteZuFrequenz("a4")).toBeCloseTo(440, 6);
  });
  it("gibt null bei ungültiger Eingabe zurück", () => {
    expect(noteZuFrequenz("H9x")).toBeNull();
    expect(noteZuFrequenz("")).toBeNull();
    expect(noteZuFrequenz("A")).toBeNull();
    expect(noteZuFrequenz("X4")).toBeNull();
    expect(noteZuFrequenz("A4.5")).toBeNull();
  });
});

describe("frequenzZuNote", () => {
  it("440 Hz -> A4 ohne Abweichung", () => {
    const r = frequenzZuNote(440);
    expect(r).not.toBeNull();
    expect(r!.note).toBe("A4");
    expect(r!.centAbweichung).toBe(0);
    expect(r!.frequenz).toBeCloseTo(440, 6);
  });
  it("880 Hz -> A5", () => {
    expect(frequenzZuNote(880)!.note).toBe("A5");
  });
  it("erkennt Cent-Abweichung nach oben", () => {
    const r = frequenzZuNote(445);
    expect(r!.note).toBe("A4");
    expect(r!.centAbweichung).toBeGreaterThan(0);
  });
  it("erkennt Cent-Abweichung nach unten", () => {
    const r = frequenzZuNote(435);
    expect(r!.note).toBe("A4");
    expect(r!.centAbweichung).toBeLessThan(0);
  });
  it("gibt null bei hz <= 0 zurück", () => {
    expect(frequenzZuNote(0)).toBeNull();
    expect(frequenzZuNote(-100)).toBeNull();
  });
  it("gibt null bei ungültiger Zahl zurück", () => {
    expect(frequenzZuNote(NaN)).toBeNull();
    expect(frequenzZuNote(Infinity)).toBeNull();
  });
});

describe("transponiere", () => {
  it("A4 + 12 Halbtöne = A5", () => {
    expect(transponiere("A4", 12)).toBe("A5");
  });
  it("A4 - 12 Halbtöne = A3", () => {
    expect(transponiere("A4", -12)).toBe("A3");
  });
  it("A4 + 1 Halbton = A#4", () => {
    expect(transponiere("A4", 1)).toBe("A#4");
  });
  it("B4 + 1 Halbton = C5 (Oktavwechsel)", () => {
    expect(transponiere("B4", 1)).toBe("C5");
  });
  it("C4 - 1 Halbton = B3 (Oktavwechsel abwärts)", () => {
    expect(transponiere("C4", -1)).toBe("B3");
  });
  it("0 Halbtöne behält die Note (normalisiert)", () => {
    expect(transponiere("A4", 0)).toBe("A4");
  });
  it("gibt null bei ungültiger Note zurück", () => {
    expect(transponiere("H9x", 2)).toBeNull();
  });
  it("gibt null bei nicht-ganzzahligem Wert zurück", () => {
    expect(transponiere("A4", 1.5)).toBeNull();
  });
});

describe("NOTEN", () => {
  it("enthält 12 Namen mit B statt H", () => {
    expect(NOTEN).toHaveLength(12);
    expect(NOTEN).toContain("B");
    expect(NOTEN).not.toContain("H");
  });
});
