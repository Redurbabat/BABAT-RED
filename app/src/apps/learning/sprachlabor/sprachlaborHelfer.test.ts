import { describe, it, expect } from "vitest";
import { mische, baueQuizOptionen, bewerteAntwort } from "./sprachlaborHelfer";
import type { LexisWort } from "../../../database/schema";

/* 🎧 RED Sprachlabor — Unit-Tests der reinen Helfer.
 * Erwartete Werte sind aus dem deterministischen Code abgeleitet:
 * mische() ist ein fixer Pseudo-Shuffle (kein Zufall), baueQuizOptionen()
 * und bewerteAntwort() bauen darauf auf. */

/** Wort-Fabrik mit sinnvollen Defaults, per over gezielt ueberschreibbar. */
function mkWort(id: string, over: Partial<LexisWort> = {}): LexisWort {
  return {
    id, wort: id, uebers: id + "-de", art: "substantiv", niveau: "A1",
    thema: "Alltag", bsp: "", bspUebers: "", favorit: false, notiz: "",
    quelle: "eigen", ...over,
  };
}

describe("mische", () => {
  it("mischt deterministisch (drei Elemente)", () => {
    expect(mische(["a", "b", "c"])).toEqual(["c", "a", "b"]);
  });
  it("zwei Elemente werden getauscht", () => {
    expect(mische(["x", "y"])).toEqual(["y", "x"]);
  });
  it("ein Element bleibt gleich, leer bleibt leer", () => {
    expect(mische(["x"])).toEqual(["x"]);
    expect(mische([])).toEqual([]);
  });
  it("laesst das Original unveraendert (reine Funktion)", () => {
    const orig = ["a", "b", "c"];
    mische(orig);
    expect(orig).toEqual(["a", "b", "c"]);
  });
});

describe("baueQuizOptionen", () => {
  it("enthaelt immer die richtige Bedeutung und fuellt auf vier Optionen", () => {
    const ziel = mkWort("z", { uebers: "Hund", thema: "Tiere" });
    const alle = [
      ziel,
      mkWort("a", { uebers: "Katze", thema: "Tiere" }),
      mkWort("b", { uebers: "Vogel", thema: "Tiere" }),
      mkWort("c", { uebers: "Maus", thema: "Tiere" }),
      mkWort("d", { uebers: "Haus", thema: "Wohnen" }),
    ];
    const opt = baueQuizOptionen(ziel, alle, 4);
    expect(opt).toHaveLength(4);
    expect(opt).toContain("Hund");
    // keine Doppelten
    expect(new Set(opt).size).toBe(4);
  });

  it("bevorzugt Ablenker aus demselben Thema (fremdes Thema entfaellt bei voller Quote)", () => {
    const ziel = mkWort("z", { uebers: "Hund", thema: "Tiere" });
    const alle = [
      ziel,
      mkWort("a", { uebers: "Katze", thema: "Tiere" }),
      mkWort("b", { uebers: "Vogel", thema: "Tiere" }),
      mkWort("c", { uebers: "Maus", thema: "Tiere" }),
      mkWort("d", { uebers: "Haus", thema: "Wohnen" }),
    ];
    const opt = baueQuizOptionen(ziel, alle, 4);
    expect(opt).not.toContain("Haus");
    const ablenker = opt.filter((o) => o !== "Hund").sort();
    expect(ablenker).toEqual(["Katze", "Maus", "Vogel"]);
  });

  it("dedupliziert Ablenker mit gleicher Bedeutung", () => {
    const ziel = mkWort("z", { uebers: "Hund", thema: "Tiere" });
    const alle = [
      ziel,
      mkWort("a", { uebers: "Katze", thema: "Tiere" }),
      mkWort("b", { uebers: "Katze", thema: "Tiere" }), // gleiche Bedeutung
      mkWort("c", { uebers: "Vogel", thema: "Voegel" }),
    ];
    const opt = baueQuizOptionen(ziel, alle, 4);
    expect(new Set(opt).size).toBe(opt.length);
    expect(opt.filter((o) => o === "Katze")).toHaveLength(1);
    expect(opt.sort()).toEqual(["Hund", "Katze", "Vogel"]);
  });

  it("schliesst Ablenker aus, die dieselbe Bedeutung wie das Ziel haben", () => {
    const ziel = mkWort("z", { uebers: "Hund", thema: "Tiere" });
    const alle = [
      ziel,
      mkWort("a", { uebers: "Hund", thema: "Tiere" }), // gleiches Wort-Ziel, anderes Lexem
      mkWort("b", { uebers: "Katze", thema: "Tiere" }),
    ];
    const opt = baueQuizOptionen(ziel, alle, 4);
    expect(opt.filter((o) => o === "Hund")).toHaveLength(1);
    expect(opt.sort()).toEqual(["Hund", "Katze"]);
  });
});

describe("bewerteAntwort", () => {
  it("exakter Treffer (normalisiert) ist richtig", () => {
    expect(bewerteAntwort("Haus", "haus")).toBe("richtig");
    expect(bewerteAntwort("  der  Hund ", "Der Hund")).toBe("richtig");
  });
  it("leere Eingabe ist falsch", () => {
    expect(bewerteAntwort("", "haus")).toBe("falsch");
    expect(bewerteAntwort("   ", "haus")).toBe("falsch");
  });
  it("ein Tippfehler bei laengeren Woertern ist fast", () => {
    expect(bewerteAntwort("hause", "haus")).toBe("fast");
    expect(bewerteAntwort("xwendin", "xwenden")).toBe("fast");
  });
  it("ein vertauschter Buchstabe bei kurzem Wort ist fast", () => {
    expect(bewerteAntwort("mai", "mal")).toBe("fast");
  });
  it("voellig andere Woerter sind falsch", () => {
    expect(bewerteAntwort("katze", "hund")).toBe("falsch");
    expect(bewerteAntwort("ab", "cd")).toBe("falsch");
  });
  it("bei Ein-Zeichen-Ziel zaehlt nur der exakte Treffer (Guard d < Laenge)", () => {
    expect(bewerteAntwort("a", "z")).toBe("falsch");
  });
});
