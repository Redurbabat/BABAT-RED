import { describe, expect, it } from "vitest";

import { DEUTSCH, NATO, textZuDeutsch, textZuNato } from "./BuchstabierService";

describe("BuchstabierService — Tabellen", () => {
  it("NATO deckt A–Z und 0–9 vollständig ab", () => {
    for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") {
      expect(NATO[c]).toBeTruthy();
    }
  });

  it("DEUTSCH deckt A–Z, Umlaute, ß und 0–9 ab", () => {
    for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ÄÖÜß") {
      expect(DEUTSCH[c]).toBeTruthy();
    }
  });

  it("bekannte Einzelwerte stimmen", () => {
    expect(NATO.X).toBe("X-ray");
    expect(NATO["9"]).toBe("Nine");
    expect(DEUTSCH.Ä).toBe("Ärger");
    expect(DEUTSCH.ß).toBe("Eszett");
  });
});

describe("textZuNato", () => {
  it("setzt SOS korrekt um", () => {
    expect(textZuNato("SOS")).toBe("Sierra Oscar Sierra");
  });

  it("mischt Buchstaben und Ziffern", () => {
    expect(textZuNato("A1")).toBe("Alfa One");
  });

  it("ignoriert Grossschreibung", () => {
    expect(textZuNato("sos")).toBe("Sierra Oscar Sierra");
  });

  it("überspringt unbekannte Zeichen wie Leerzeichen und Sonderzeichen", () => {
    expect(textZuNato("A B!")).toBe("Alfa Bravo");
  });

  it("liefert bei leerem Text einen leeren String", () => {
    expect(textZuNato("")).toBe("");
  });

  it("liefert bei nur unbekannten Zeichen einen leeren String", () => {
    expect(textZuNato("...")).toBe("");
  });
});

describe("textZuDeutsch", () => {
  it("setzt AB korrekt um", () => {
    expect(textZuDeutsch("AB")).toBe("Anton Berta");
  });

  it("behandelt Umlaute und ß", () => {
    expect(textZuDeutsch("Äß")).toBe("Ärger Eszett");
  });

  it("ignoriert Grossschreibung", () => {
    expect(textZuDeutsch("ab")).toBe("Anton Berta");
  });

  it("setzt Ziffern um", () => {
    expect(textZuDeutsch("07")).toBe("Null Sieben");
  });

  it("überspringt unbekannte Zeichen", () => {
    expect(textZuDeutsch("A-B")).toBe("Anton Berta");
  });
});
