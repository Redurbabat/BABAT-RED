import { describe, it, expect } from "vitest";
import { ankiFeld, istAnkiTxt, importiereCsv, importiereAnkiTxt } from "./LexisCsvService";

describe("ankiFeld", () => {
  it("entfernt [sound:…]-Marker", () => {
    expect(ankiFeld("[sound:av.mp3]Wasser")).toBe("Wasser");
  });
  it("löst Cloze-Klammern auf", () => {
    expect(ankiFeld("{{c1::Wort}}")).toBe("Wort");
    expect(ankiFeld("{{c2::Wort::Hinweis}}")).toBe("Wort");
  });
  it("strippt HTML und wandelt <br> in Leerzeichen", () => {
    expect(ankiFeld("a<br>b")).toBe("a b");
    expect(ankiFeld("<b>fett</b>")).toBe("fett");
  });
  it("dekodiert Entities und normalisiert Leerraum", () => {
    expect(ankiFeld("&amp;&lt;&gt;")).toBe("&<>");
    expect(ankiFeld("  x   y  ")).toBe("x y");
  });
});

describe("istAnkiTxt", () => {
  it("erkennt #-Kopfzeilen", () => {
    expect(istAnkiTxt("#separator:tab\nav\tWasser")).toBe(true);
    expect(istAnkiTxt("#html:false\n…")).toBe(true);
  });
  it("erkennt Tab-getrennte Datenzeilen", () => {
    expect(istAnkiTxt("av\tWasser")).toBe(true);
  });
  it("lehnt reine CSV/leere Eingabe ab", () => {
    expect(istAnkiTxt("av,Wasser")).toBe(false);
    expect(istAnkiTxt("")).toBe(false);
  });
});

describe("importiereCsv", () => {
  it("überspringt die Kopfzeile und zählt gültige Zeilen", () => {
    const r = importiereCsv("wort,uebersetzung\nav,Wasser\nnan,Brot");
    expect(r.anzahl).toBe(2);
    expect(typeof r.mutator).toBe("function");
  });
  it("ohne Kopfzeile: filtert leere Zeilen", () => {
    expect(importiereCsv("av,Wasser\n,leer").anzahl).toBe(1);
  });
  it("leere Datei wirft", () => {
    expect(() => importiereCsv("")).toThrow();
  });
  it("nur Kopf ohne Daten wirft", () => {
    expect(() => importiereCsv("wort,uebersetzung\n")).toThrow();
  });
});

describe("importiereAnkiTxt", () => {
  it("liest Tab-getrennte Zeilen, überspringt #-Kopf", () => {
    const r = importiereAnkiTxt("#separator:tab\nav\tWasser\nnan\tBrot");
    expect(r.anzahl).toBe(2);
  });
  it("säubert Felder (sound-Marker) und behält Beispiel", () => {
    expect(importiereAnkiTxt("av\tWasser\t[sound:x]Beispiel").anzahl).toBe(1);
  });
  it("ohne Übersetzung (kein Tab) wirft", () => {
    expect(() => importiereAnkiTxt("nur-ein-feld")).toThrow();
  });
});
