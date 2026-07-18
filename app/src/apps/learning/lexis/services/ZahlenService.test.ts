import { describe, it, expect, afterEach, vi } from "vitest";
import type { LexisWort } from "../../../../database/schema";
import { zahlenAusWoerter, generiereZiffer, naechsteAufgabe } from "./ZahlenService";

/** Minimaler, voll typisierter LexisWort-Bauer. Fuer den Zahlen-Trainer
 * sind nur art/uebers/wort relevant; der Rest bekommt neutrale Defaults. */
function mkWort(p: Partial<LexisWort> & { wort: string; uebers: string }): LexisWort {
  return {
    id: p.id ?? p.wort,
    wort: p.wort,
    uebers: p.uebers,
    art: p.art ?? "zahl",
    niveau: p.niveau ?? "A1",
    thema: p.thema ?? "Zahlen",
    bsp: "",
    bspUebers: "",
    favorit: false,
    notiz: "",
    quelle: "eigen",
  };
}

afterEach(() => vi.restoreAllMocks());

describe("zahlenAusWoerter", () => {
  it("leitet Werte aus der deutschen Uebersetzung ab und sortiert aufsteigend", () => {
    const input = [
      mkWort({ wort: "se", uebers: "drei" }),
      mkWort({ wort: "yek", uebers: "eins" }),
      mkWort({ wort: "du", uebers: "zwei" }),
    ];
    expect(zahlenAusWoerter(input)).toEqual([
      { zahl: 1, wort: "yek" },
      { zahl: 2, wort: "du" },
      { zahl: 3, wort: "se" },
    ]);
  });

  it("ignoriert Woerter, deren art nicht zahl ist", () => {
    const input = [
      mkWort({ wort: "mal", uebers: "eins", art: "substantiv" }),
      mkWort({ wort: "yek", uebers: "eins" }),
    ];
    expect(zahlenAusWoerter(input)).toEqual([{ zahl: 1, wort: "yek" }]);
  });

  it("ignoriert unbekannte Uebersetzungen", () => {
    const input = [
      mkWort({ wort: "xxx", uebers: "banane" }),
      mkWort({ wort: "du", uebers: "zwei" }),
    ];
    expect(zahlenAusWoerter(input)).toEqual([{ zahl: 2, wort: "du" }]);
  });

  it("dedupliziert nach Wert (das erste Wort gewinnt)", () => {
    const input = [
      mkWort({ wort: "du", uebers: "zwei" }),
      mkWort({ wort: "dudu", uebers: "zwei" }),
    ];
    expect(zahlenAusWoerter(input)).toEqual([{ zahl: 2, wort: "du" }]);
  });

  it("zerlegt zusammengesetzte Uebersetzungen am ersten Trennzeichen und ist case-insensitiv", () => {
    const input = [
      mkWort({ wort: "penc", uebers: "funf (5)" }),
      mkWort({ wort: "ses", uebers: "sechs/six" }),
      mkWort({ wort: "hest", uebers: "acht, 8" }),
      mkWort({ wort: "deh", uebers: "Zehn" }),
    ];
    expect(zahlenAusWoerter(input)).toEqual([
      { zahl: 5, wort: "penc" },
      { zahl: 6, wort: "ses" },
      { zahl: 8, wort: "hest" },
      { zahl: 10, wort: "deh" },
    ]);
  });

  it("liefert ein leeres Array fuer eine leere Eingabe", () => {
    expect(zahlenAusWoerter([])).toEqual([]);
  });
});

describe("generiereZiffer", () => {
  it("erzeugt bei Standard-max eine ganze Zahl im Bereich 0..100 (Invariante)", () => {
    for (let i = 0; i < 300; i++) {
      const item = generiereZiffer();
      expect(item.zahl).toBeGreaterThanOrEqual(0);
      expect(item.zahl).toBeLessThanOrEqual(100);
      expect(Number.isInteger(item.zahl)).toBe(true);
      expect(item.wort).toBe(String(item.zahl));
    }
  });

  it("respektiert die max-Grenze (Invariante)", () => {
    for (let i = 0; i < 300; i++) {
      const item = generiereZiffer(5);
      expect(item.zahl).toBeGreaterThanOrEqual(0);
      expect(item.zahl).toBeLessThanOrEqual(5);
    }
  });

  it("ist bei gemocktem Zufall deterministisch", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    expect(generiereZiffer()).toEqual({ zahl: 50, wort: "50" }); // floor(0.5 * 101)
    expect(generiereZiffer(9)).toEqual({ zahl: 5, wort: "5" }); // floor(0.5 * 10)
  });
});

describe("naechsteAufgabe", () => {
  it("faellt bei leerem Pool auf eine generierte Ziffer zurueck", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(naechsteAufgabe([])).toEqual({ zahl: 0, wort: "0" });
  });

  it("liefert bei einelementigem Pool immer dieses Element", () => {
    const pool = [{ zahl: 42, wort: "vierzig-zwei" }];
    expect(naechsteAufgabe(pool, 42)).toBe(pool[0]);
    expect(naechsteAufgabe(pool)).toBe(pool[0]);
  });

  it("gibt bei mehreren Elementen immer ein Element aus dem Pool zurueck (Invariante)", () => {
    const pool = [
      { zahl: 1, wort: "a" },
      { zahl: 2, wort: "b" },
      { zahl: 3, wort: "c" },
      { zahl: 4, wort: "d" },
    ];
    for (let i = 0; i < 300; i++) {
      const item = naechsteAufgabe(pool, i % 4);
      expect(pool).toContain(item);
    }
  });

  it("vermeidet die letzte Aufgabe, wenn ein anderes Element verfuegbar ist", () => {
    const pool = [
      { zahl: 1, wort: "a" },
      { zahl: 2, wort: "b" },
    ];
    // 1. Zug trifft die letzte (Index 0), Wiederholung zieht Index 1.
    vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.9);
    expect(naechsteAufgabe(pool, 1)).toEqual({ zahl: 2, wort: "b" });
  });

  it("kann die letzte Aufgabe zurueckgeben, wenn nie ein anderes Element gezogen wird", () => {
    const pool = [
      { zahl: 1, wort: "a" },
      { zahl: 2, wort: "b" },
    ];
    // Zufall liefert stets Index 0 -> nach 6 Versuchen bleibt es die letzte.
    vi.spyOn(Math, "random").mockReturnValue(0);
    expect(naechsteAufgabe(pool, 1)).toEqual({ zahl: 1, wort: "a" });
  });
});
