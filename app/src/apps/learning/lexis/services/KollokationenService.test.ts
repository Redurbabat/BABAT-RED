import { describe, it, expect } from "vitest";
import {
  woerterMitBeispiel,
  sucheInBeispielen,
  kollokationenZu,
  hebeWortHervor,
} from "./KollokationenService";
import type { LexisWort } from "../../../../database/schema";

/* RED Lexis Kollokationen - reine Aggregation ueber vorhandene Woerter.
 * Alle Funktionen sind deterministisch; getestet wird die exakte
 * Rueckgabe-Struktur (gefilterte Woerter bzw. pre/treffer/post-Fragmente). */

function mkWort(over: Partial<LexisWort> = {}): LexisWort {
  return {
    id: "w",
    wort: "wort",
    uebers: "uebersetzung",
    art: "substantiv",
    niveau: "A1",
    thema: "Test",
    bsp: "",
    bspUebers: "",
    favorit: false,
    notiz: "",
    quelle: "eigen",
    ...over,
  };
}

describe("woerterMitBeispiel", () => {
  it("behaelt nur Woerter mit nicht-leerem Beispielsatz", () => {
    const woerter = [
      mkWort({ id: "1", bsp: "Av sar e." }),
      mkWort({ id: "2", bsp: "" }),
      mkWort({ id: "3", bsp: "   " }), // nur Leerraum -> trim laenge 0
      mkWort({ id: "4", bsp: "Roj bas." }),
    ];
    expect(woerterMitBeispiel(woerter).map((w) => w.id)).toEqual(["1", "4"]);
  });

  it("leere Liste -> leere Liste", () => {
    expect(woerterMitBeispiel([])).toEqual([]);
  });
});

describe("sucheInBeispielen", () => {
  const woerter = [
    mkWort({ id: "1", wort: "av", bsp: "Av sar e.", bspUebers: "Wasser ist kalt." }),
    mkWort({ id: "2", wort: "roj", bsp: "Roj bas.", bspUebers: "Guten Tag." }),
    mkWort({ id: "3", wort: "av-ohne", bsp: "" }), // Wort-Treffer, aber ohne Beispiel
  ];

  it("leere Suche liefert alle Woerter mit Beispiel", () => {
    expect(sucheInBeispielen(woerter, "").map((w) => w.id)).toEqual(["1", "2"]);
  });

  it("nur-Leerraum-Suche liefert ebenfalls alle Woerter mit Beispiel", () => {
    expect(sucheInBeispielen(woerter, "   ").map((w) => w.id)).toEqual(["1", "2"]);
  });

  it("findet im Beispielsatz (case-insensitive)", () => {
    expect(sucheInBeispielen(woerter, "SAR").map((w) => w.id)).toEqual(["1"]);
  });

  it("findet in der Beispiel-Uebersetzung", () => {
    expect(sucheInBeispielen(woerter, "guten").map((w) => w.id)).toEqual(["2"]);
  });

  it("findet im Wort selbst", () => {
    expect(sucheInBeispielen(woerter, "roj").map((w) => w.id)).toEqual(["2"]);
  });

  it("ignoriert Woerter ohne Beispiel, auch bei Wort-Treffer", () => {
    // "av" steckt in Wort 1 (Satz) und Wort 3 (Wort, aber ohne Beispiel) -> nur 1
    expect(sucheInBeispielen(woerter, "av").map((w) => w.id)).toEqual(["1"]);
  });

  it("kein Treffer -> leeres Array", () => {
    expect(sucheInBeispielen(woerter, "xyz")).toEqual([]);
  });
});

describe("kollokationenZu", () => {
  const ziel = mkWort({ id: "ziel", wort: "av", bsp: "Av sar e." });
  const woerter = [
    ziel,
    mkWort({ id: "a", wort: "vexwarin", bsp: "Ez av vedixwim." }), // enthaelt "av"
    mkWort({ id: "b", wort: "hewa", bsp: "Hewa germ e." }), // enthaelt kein "av"
    mkWort({ id: "c", wort: "germ", bsp: "AV germ e." }), // enthaelt "av" (Grossbuchstaben)
    mkWort({ id: "d", wort: "leer", bsp: "" }), // ohne Beispiel
  ];

  it("findet andere Woerter, deren Beispielsatz das Zielwort enthaelt", () => {
    const r = kollokationenZu(woerter, ziel);
    expect(r.map((w) => w.id).sort()).toEqual(["a", "c"]);
  });

  it("schliesst das Zielwort selbst aus", () => {
    expect(kollokationenZu(woerter, ziel).map((w) => w.id)).not.toContain("ziel");
  });

  it("respektiert das Maximum (Standard 8, explizit)", () => {
    const many = [
      ziel,
      ...Array.from({ length: 10 }, (_, i) => mkWort({ id: `m${i}`, wort: `w${i}`, bsp: "Av her roj." })),
    ];
    expect(kollokationenZu(many, ziel, 3)).toHaveLength(3);
    expect(kollokationenZu(many, ziel)).toHaveLength(8); // Default-Maximum
  });

  it("leeres Zielwort -> leeres Array", () => {
    expect(kollokationenZu(woerter, mkWort({ id: "x", wort: "   " }))).toEqual([]);
  });
});

describe("hebeWortHervor", () => {
  it("zerlegt den Satz um den Treffer (Original-Schreibweise bleibt erhalten)", () => {
    expect(hebeWortHervor("Av sar e.", "av")).toEqual({ pre: "", treffer: "Av", post: " sar e." });
  });

  it("findet den Treffer in der Satzmitte", () => {
    expect(hebeWortHervor("Ez av vedixwim", "av")).toEqual({ pre: "Ez ", treffer: "av", post: " vedixwim" });
  });

  it("pre + treffer + post ergibt wieder den Originalsatz, treffer hat Wort-Laenge", () => {
    const satz = "Roj bas, av sar e.";
    const r = hebeWortHervor(satz, "AV");
    expect(r).not.toBeNull();
    if (r) {
      expect(r.pre + r.treffer + r.post).toBe(satz);
      expect(r.treffer.length).toBe(2);
    }
  });

  it("kein Treffer -> null", () => {
    expect(hebeWortHervor("Roj bas.", "xyz")).toBeNull();
  });
});
