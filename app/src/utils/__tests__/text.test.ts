import { describe, expect, it } from "vitest";
import { editDistance, normAntwort, regexEscape } from "../text";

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

describe("regexEscape", () => {
  it("macht Nutzertext mit Klammern RegExp-sicher (Sprachlabor-Crash-Klasse)", () => {
    const wort = "mal (Haus)";
    const re = new RegExp(regexEscape(wort));
    expect(re.test("das mal (Haus) hier")).toBe(true);
  });
});
