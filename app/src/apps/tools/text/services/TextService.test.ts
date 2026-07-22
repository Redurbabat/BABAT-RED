import { describe, expect, it } from "vitest";
import {
  statistik, titelSchreibung, satzSchreibung, sortiereZeilen, entferneDuplikate,
  kehreZeilen, kehreText, raeumeLeerzeichen, ersetze, slug, wortHaeufigkeit,
} from "./TextService";

describe("TextService", () => {
  it("statistik zählt Zeichen/Wörter/Zeilen/Sätze", () => {
    const s = statistik("Hallo Welt.\nZweite Zeile!");
    expect(s.woerter).toBe(4);
    expect(s.zeilen).toBe(2);
    expect(s.saetze).toBe(2);
    expect(s.zeichenOhneLeer).toBe(statistik("Hallo Welt.\nZweite Zeile!").zeichen - 3);
    expect(statistik("").woerter).toBe(0);
    expect(statistik("").zeilen).toBe(0);
  });

  it("Titel- und Satz-Schreibung", () => {
    expect(titelSchreibung("hallo schöne welt")).toBe("Hallo Schöne Welt");
    expect(satzSchreibung("hallo. wie geht es? gut")).toBe("Hallo. Wie geht es? Gut");
  });

  it("sortiereZeilen A-Z und nach Länge", () => {
    expect(sortiereZeilen("banane\napfel\nkirsche", "az")).toBe("apfel\nbanane\nkirsche");
    expect(sortiereZeilen("ccc\na\nbb", "laenge")).toBe("a\nbb\nccc");
  });

  it("entferneDuplikate behält erste, Reihenfolge stabil", () => {
    expect(entferneDuplikate("a\nb\nA\nc\nb")).toBe("a\nb\nc");
    expect(entferneDuplikate("a\nA", false)).toBe("a\nA");
  });

  it("kehreZeilen und kehreText", () => {
    expect(kehreZeilen("1\n2\n3")).toBe("3\n2\n1");
    expect(kehreText("abc")).toBe("cba");
  });

  it("raeumeLeerzeichen trimmt und kürzt Mehrfach-Leerzeichen", () => {
    expect(raeumeLeerzeichen("  a   b  \n\n  c ")).toBe("a b\nc");
  });

  it("ersetze zählt Treffer, escaped Sonderzeichen", () => {
    expect(ersetze("a.b.c", ".", "-")).toEqual({ text: "a-b-c", treffer: 2 });
    expect(ersetze("Auto auto", "auto", "X", true).treffer).toBe(2);
  });

  it("slug: Umlaute, Sonderzeichen, Trim", () => {
    expect(slug("Grüße aus Zürich!")).toBe("gruesse-aus-zuerich");
    expect(slug("  Hallo — Welt  ")).toBe("hallo-welt");
  });

  it("wortHaeufigkeit liefert Top-Wörter sortiert", () => {
    const h = wortHaeufigkeit("rot rot blau grün rot blau", 2);
    expect(h).toEqual([{ wort: "rot", anzahl: 3 }, { wort: "blau", anzahl: 2 }]);
  });
});
