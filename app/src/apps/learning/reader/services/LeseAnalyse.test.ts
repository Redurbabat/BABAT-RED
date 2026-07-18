import { describe, it, expect } from "vitest";
import { textStatistik, leseStreakWochen } from "./LeseAnalyse";
import { leseWoche } from "./LeseStatService";

describe("textStatistik", () => {
  it("leerer Text → alles 0", () => {
    expect(textStatistik("")).toEqual({ woerter: 0, saetze: 0, absaetze: 0, oeWpS: 0 });
  });

  it("zaehlt Woerter, Saetze und Absaetze und mittelt", () => {
    // 7 Woerter, 3 Endzeichen (. ? !), 1 Absatz. 7/3 = 2.333 → 2.3
    expect(textStatistik("Hallo Welt. Wie geht es dir? Gut!")).toEqual({
      woerter: 7, saetze: 3, absaetze: 1, oeWpS: 2.3,
    });
  });

  it("erkennt mehrere Absaetze (Leerzeile) und rundet glatt", () => {
    // 6 Woerter, 2 Saetze, 2 Absaetze → 6/2 = 3
    expect(textStatistik("Erster Absatz hier.\n\nZweiter Absatz da.")).toEqual({
      woerter: 6, saetze: 2, absaetze: 2, oeWpS: 3,
    });
  });

  it("ohne Endzeichen aber mit Woertern → ein Satz", () => {
    expect(textStatistik("nur drei woerter")).toEqual({
      woerter: 3, saetze: 1, absaetze: 1, oeWpS: 3,
    });
  });

  it("Bindestrich- und Apostroph-Woerter zaehlen als eins", () => {
    // wie in LeseStatService: "Schutz-Leiter" und "L'énergie" je ein Wort
    const s = textStatistik("Schutz-Leiter L'énergie.");
    expect(s.woerter).toBe(2);
    expect(s.saetze).toBe(1);
  });
});

describe("leseStreakWochen", () => {
  const jetzt = new Date(2026, 6, 18); // fixes Bezugsdatum
  const wJetzt = leseWoche(jetzt);
  const wVor1 = leseWoche(new Date(2026, 6, 11));
  const wVor2 = leseWoche(new Date(2026, 6, 4));
  const wVor3 = leseWoche(new Date(2026, 5, 27));

  it("leerer Verlauf → 0", () => {
    expect(leseStreakWochen([], jetzt)).toBe(0);
  });

  it("aktuelle Woche plus zwei lueckenlose Vorwochen → 3", () => {
    const v = [{ woche: wJetzt, anzahl: 5 }, { woche: wVor1, anzahl: 3 }, { woche: wVor2, anzahl: 8 }];
    expect(leseStreakWochen(v, jetzt)).toBe(3);
  });

  it("aktuelle Woche leer, aber Vorwochen belegt (Woche laeuft noch) → tolerant ab Vorwoche", () => {
    const v = [{ woche: wVor1, anzahl: 3 }, { woche: wVor2, anzahl: 8 }];
    expect(leseStreakWochen(v, jetzt)).toBe(2);
  });

  it("weder aktuelle noch Vorwoche belegt → 0", () => {
    const v = [{ woche: wVor2, anzahl: 8 }];
    expect(leseStreakWochen(v, jetzt)).toBe(0);
  });

  it("Luecke bricht den Streak (aktuell + Vor1 belegt, Vor2 fehlt) → 2", () => {
    const v = [{ woche: wJetzt, anzahl: 5 }, { woche: wVor1, anzahl: 3 }, { woche: wVor3, anzahl: 9 }];
    expect(leseStreakWochen(v, jetzt)).toBe(2);
  });

  it("Wochen mit 0 Woertern zaehlen nicht", () => {
    const v = [{ woche: wJetzt, anzahl: 0 }, { woche: wVor1, anzahl: 3 }];
    expect(leseStreakWochen(v, jetzt)).toBe(1);
  });
});
