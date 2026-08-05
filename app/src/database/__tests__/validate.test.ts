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
  it("lehnt null in einem vorhandenen Pflichtbereich ab", () => {
    const fehler = pruefeDbStruktur({ profil: {}, settings: {}, theme: null });
    expect(fehler).toBeTruthy();
    expect(fehler).toContain("theme");
  });
  it("prüft auch bekannte verschachtelte Bereichsgrenzen", () => {
    const fehler = pruefeDbStruktur({ redOs: { fitness: null } });
    expect(fehler).toBeTruthy();
    expect(fehler).toContain("redOs.fitness");
  });
  it.each([
    [{ theme: { accent: null } }, "theme.accent"],
    [{ settings: { sync: null } }, "settings.sync"],
    [{ finanzen: { eintraege: "kompakt-v2" } }, "finanzen.eintraege"],
  ])(
    "lehnt falsche bekannte Grundtypen rekursiv ab (%s)",
    (kandidat, pfad) => {
      const fehler = pruefeDbStruktur(kandidat);
      expect(fehler).toBeTruthy();
      expect(fehler).toContain(pfad);
    },
  );
  it("lässt unbekannte verschachtelte Zukunftsfelder unverändert zu", () => {
    expect(pruefeDbStruktur({
      theme: {
        accent: "#fff",
        renderingV9: { shader: null, layers: "packed" },
      },
    })).toBeNull();
  });
});
