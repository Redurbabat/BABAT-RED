import { describe, it, expect } from "vitest";
import { parseQA, parsePfeil, waehleFormat, parseWerkstattAuto, entwurfWarnungen } from "./KartenFormate";

describe("parseQA", () => {
  it("liest Q/A- und Frage/Antwort-Bloecke, mehrzeilige Antwort inklusive", () => {
    const text = "Q: Was ist Ohm?\nA: Einheit des Widerstands\nSie misst R.\n\nFrage 1: Hauptstadt?\nAntwort: Bern";
    expect(parseQA(text)).toEqual([
      { front: "Was ist Ohm?", back: "Einheit des Widerstands Sie misst R." },
      { front: "Hauptstadt?", back: "Bern" },
    ]);
  });
  it("ohne Antwort-Zeile entsteht keine Karte", () => {
    expect(parseQA("Q: nur eine Frage")).toEqual([]);
  });
  it("verwechselt normale Doppelpunkt-Zeilen nicht mit Fragen", () => {
    // "Frankreich: Paris" ist keine Q-Zeile (kein Q/F/Frage-Label)
    expect(parseQA("Frankreich: Paris")).toEqual([]);
  });
});

describe("parsePfeil", () => {
  it("erkennt Pfeil- und Gleich-Trenner, Listenpunkte werden entfernt", () => {
    expect(parsePfeil("Katze → cat\nHund => dog\n- Vogel -> bird")).toEqual([
      { front: "Katze", back: "cat" },
      { front: "Hund", back: "dog" },
      { front: "Vogel", back: "bird" },
    ]);
  });
  it("ignoriert Zeilen ohne Vorderseite", () => {
    expect(parsePfeil("=nur hinten")).toEqual([]);
  });
});

describe("waehleFormat", () => {
  it("leere Eingabe", () => {
    expect(waehleFormat("   \n  ")).toBe("leer");
  });
  it("Q/A-Bloecke", () => {
    expect(waehleFormat("Q: a\nA: b")).toBe("qa");
  });
  it("Pfeil ohne Bulk-Trenner", () => {
    expect(waehleFormat("Katze → cat")).toBe("pfeil");
  });
  it("klassische Bulk-Trenner haben Vorrang vor Pfeil", () => {
    expect(waehleFormat("Ohm | Widerstand")).toBe("bulk");
  });
});

describe("parseWerkstattAuto", () => {
  it("waehlt klassisch fuer Pipe-Zeilen", () => {
    expect(parseWerkstattAuto("Ohm | Widerstand")).toEqual([{ front: "Ohm", back: "Widerstand" }]);
  });
  it("waehlt Q/A fuer Frage-Antwort", () => {
    expect(parseWerkstattAuto("Q: X\nA: Y")).toEqual([{ front: "X", back: "Y" }]);
  });
  it("waehlt Pfeil fuer Pfeil-Zeilen", () => {
    expect(parseWerkstattAuto("a → b")).toEqual([{ front: "a", back: "b" }]);
  });
});

describe("entwurfWarnungen", () => {
  it("meldet Doppel und Konflikte", () => {
    expect(entwurfWarnungen([
      { front: "a", back: "1" },
      { front: "a", back: "1" }, // exaktes Doppel
      { front: "a", back: "2" }, // Konflikt (gleiche Vorderseite, andere Rueckseite)
      { front: "b", back: "3" },
    ])).toEqual(["1 doppelte Karte in der Eingabe", "1 Vorderseite mit unterschiedlicher Rückseite"]);
  });
  it("mehrere Doppel werden im Plural gezaehlt", () => {
    expect(entwurfWarnungen([
      { front: "x", back: "1" },
      { front: "x", back: "1" },
      { front: "y", back: "2" },
      { front: "y", back: "2" },
    ])).toEqual(["2 doppelte Karten in der Eingabe"]);
  });
  it("saubere Eingabe ohne Warnungen", () => {
    expect(entwurfWarnungen([{ front: "a", back: "1" }, { front: "b", back: "2" }])).toEqual([]);
  });
});
