import { describe, expect, it } from "vitest";
import { pruefeDbStruktur } from "../validate";

describe("pruefeDbStruktur (Import-Grenze)", () => {
  it("akzeptiert eine plausible Teil-DB", () => {
    expect(pruefeDbStruktur({ flashcards: [], ziele: [{ txt: "x" }], settings: {} })).toBeNull();
  });
  it("akzeptiert unbekannte Zusatzfelder (loose)", () => {
    expect(pruefeDbStruktur({ flashcards: [], zukunftsFeld: 42 })).toBeNull();
  });
  it("lehnt eine Liste mit falschem Grundtyp ab und nennt das Feld", () => {
    const fehler = pruefeDbStruktur({ flashcards: "kaputt" });
    expect(fehler).toBeTruthy();
    expect(fehler).toContain("flashcards");
  });
  it("lehnt ein Objekt-Feld ab, das als Liste kommt", () => {
    const fehler = pruefeDbStruktur({ settings: ["falsch"] });
    expect(fehler).toBeTruthy();
    expect(fehler).toContain("settings");
  });
});
