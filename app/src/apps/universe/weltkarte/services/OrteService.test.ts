import { describe, it, expect, beforeEach } from "vitest";
import { lesezeichen, istLesezeichen, toggleLesezeichen, letzteOrte, merkeSprung, leseEbenen, speichereEbenen, exportLesezeichen, importLesezeichen } from "./OrteService";

describe("Welt-karte Lesezeichen", () => {
  beforeEach(() => localStorage.clear());
  it("togglet an und aus, neueste zuerst", () => {
    expect(lesezeichen()).toEqual([]);
    toggleLesezeichen("Hewlêr");
    expect(istLesezeichen("Hewlêr")).toBe(true);
    toggleLesezeichen("Amed");
    expect(lesezeichen()[0]).toBe("Amed");
    toggleLesezeichen("Hewlêr");
    expect(istLesezeichen("Hewlêr")).toBe(false);
  });
});

describe("Welt-karte zuletzt besucht", () => {
  beforeEach(() => localStorage.clear());
  it("merkt Sprünge dedupliziert, neueste zuerst", () => {
    merkeSprung("Wan");
    merkeSprung("Kobanê");
    merkeSprung("Wan"); // rückt nach vorn, kein Duplikat
    expect(letzteOrte()).toEqual(["Wan", "Kobanê"]);
  });
  it("kappt bei 8", () => {
    for (let i = 0; i < 12; i++) merkeSprung(`Ort ${i}`);
    expect(letzteOrte().length).toBe(8);
    expect(letzteOrte()[0]).toBe("Ort 11");
  });
});

describe("Ebenen-Persistenz", () => {
  beforeEach(() => localStorage.clear());
  it("Fallback ohne gespeicherten Zustand", () => {
    expect(leseEbenen({ clouds: true })).toEqual({ clouds: true });
  });
  it("speichert und liest zurück", () => {
    speichereEbenen({ clouds: false, pois: true });
    expect(leseEbenen({ clouds: true })).toEqual({ clouds: false, pois: true });
  });
});

describe("Lesezeichen Export/Import", () => {
  beforeEach(() => localStorage.clear());
  it("Roundtrip additiv + dedupliziert", () => {
    toggleLesezeichen("Wan");
    const json = exportLesezeichen();
    toggleLesezeichen("Wan"); // entfernen
    const liste = importLesezeichen(json);
    expect(liste).toContain("Wan");
    // erneuter Import fügt kein Duplikat hinzu
    expect(importLesezeichen(json).filter((x) => x === "Wan").length).toBe(1);
  });
  it("ungültiges JSON → unverändert", () => {
    toggleLesezeichen("Amed");
    expect(importLesezeichen("kein json")).toEqual(["Amed"]);
  });
});
