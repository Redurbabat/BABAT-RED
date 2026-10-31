import { describe, expect, it, vi } from "vitest";
import { editDistance, ersteGrapheme, normAntwort, regexEscape } from "../text";

describe("editDistance", () => {
  it("klassischer Fall kitten→sitting = 3", () => {
    expect(editDistance("kitten", "sitting")).toBe(3);
  });
  it("identische Strings = 0", () => {
    expect(editDistance("mal", "mal")).toBe(0);
  });
  it("leerer String = Länge des anderen", () => {
    expect(editDistance("", "abc")).toBe(3);
    expect(editDistance("abc", "")).toBe(3);
  });
  it("kurdische Sonderzeichen zählen als 1 Ersetzung", () => {
    expect(editDistance("şev", "sev")).toBe(1);
  });
});

describe("normAntwort", () => {
  it("trimmt, kleint und verdichtet Leerzeichen", () => {
    expect(normAntwort("  Ez   Baş im ")).toBe("ez baş im");
  });
});

describe("ersteGrapheme", () => {
  it("erhält Familien-Emojis, Variationszeichen und kombinierte Buchstaben", () => {
    expect(ersteGrapheme("👨‍👩‍👧‍👦❤️rest", 2)).toBe("👨‍👩‍👧‍👦❤️");
    expect(ersteGrapheme("u\u0308ben", 1)).toBe("u\u0308");
  });
  it("beendet leere oder ungültige Anforderungen", () => {
    for (const count of [0, -1, NaN, Infinity]) expect(ersteGrapheme("test", count)).toBe("");
    expect(ersteGrapheme("", 2)).toBe("");
  });
  it("liest den restlichen untrusted Inhalt nicht in ein grosses Array ein", () => {
    const spy = vi.spyOn(Intl.Segmenter.prototype, "segment").mockImplementationOnce(() => ({
      *[Symbol.iterator]() { yield { segment: "👨‍👩‍👧‍👦" }; yield { segment: "❤️" }; throw new Error("Suffix darf nicht ausgewertet werden"); },
    } as unknown as Intl.Segments));
    try { expect(ersteGrapheme("Test", 2)).toBe("👨‍👩‍👧‍👦❤️"); } finally { spy.mockRestore(); }
  });
});

describe("regexEscape", () => {
  it("macht Nutzertext mit Klammern RegExp-sicher (Sprachlabor-Crash-Klasse)", () => {
    const wort = "mal (Haus)";
    const re = new RegExp(regexEscape(wort));
    expect(re.test("das mal (Haus) hier")).toBe(true);
  });
});
