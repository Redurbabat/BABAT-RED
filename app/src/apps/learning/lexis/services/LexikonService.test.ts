import { describe, it, expect } from "vitest";
import {
  basisZuLexisWort,
  parseEigeneListe,
  basisLexikonSync,
  sucheBasis,
  basisBeispiel,
} from "./LexikonService";
import type { LexikonEintrag } from "./LexikonService";

/* Reine, deterministisch prüfbare Helfer des Basis-Lexikon-Service.
 *
 * ABSICHTLICH NICHT getestet (brauchen das per fetch geladene Basis-Lexikon-
 * Asset, das in happy-dom nicht verfügbar ist bzw. auf dem Modul-Cache
 * beruht): ladeBasisLexikon, ladeBeispiele, importiereTopBasis,
 * topBasisStatus, planeNachschub, uebernehmeBasisWort und importiereEigeneListe
 * (DB-Mutatoren über lexSprache). Für sucheBasis/basisLexikonSync/basisBeispiel
 * wird nur der "nicht geladen"-Fallback-Vertrag geprüft — es wird bewusst
 * NIE ein fetch ausgelöst, damit der Modul-Cache leer bleibt. */

describe("basisZuLexisWort — Richtung ku (Lemma ist Zielwort)", () => {
  it("vollständiger Eintrag wird 1:1 auf ein LexisWort abgebildet", () => {
    const e: LexikonEintrag = {
      w: "av",
      ue: ["Wasser", "H2O"],
      en: ["water"],
      art: "substantiv",
      niveau: "A2",
      thema: "Natur",
      aus: "[av]",
      so: "aw",
    };
    expect(basisZuLexisWort(e, "ku")).toEqual({
      wort: "av",
      uebers: "Wasser",
      en: "water",
      art: "substantiv",
      niveau: "A2",
      thema: "Natur",
      bsp: "",
      bspUebers: "",
      aussprache: "[av]",
      dialekt: { sorani: "aw" },
      favorit: false,
      notiz: "",
      quelle: "starter",
    });
  });

  it("ohne ue, aber mit en → uebers bekommt (en)-Präfix, en = erste Glosse", () => {
    const e: LexikonEintrag = { w: "foo", ue: [], en: ["bar", "baz"] };
    const w = basisZuLexisWort(e, "ku");
    expect(w.uebers).toBe("(en) bar");
    expect(w.en).toBe("bar");
  });

  it("ohne ue und ohne en → uebers leer, en/dialekt undefined", () => {
    const e: LexikonEintrag = { w: "leer", ue: [] };
    const w = basisZuLexisWort(e, "ku");
    expect(w.wort).toBe("leer");
    expect(w.uebers).toBe("");
    expect(w.en).toBeUndefined();
    expect(w.dialekt).toBeUndefined();
  });

  it("vorhandener Beispielsatz (bsp/bu) wird übernommen", () => {
    const e: LexikonEintrag = { w: "roj", ue: ["Tag"], bsp: "Roj baş", bu: "Guten Tag" };
    const w = basisZuLexisWort(e, "ku");
    expect(w.bsp).toBe("Roj baş");
    expect(w.bspUebers).toBe("Guten Tag");
  });

  it("fehlendes Thema fällt auf \"Basis-Lexikon\" zurück", () => {
    expect(basisZuLexisWort({ w: "x", ue: ["X"] }, "ku").thema).toBe("Basis-Lexikon");
  });
});

describe("basisZuLexisWort — Richtung de (Umdrehung zu Kurmancî-Lemma)", () => {
  it("de-Eintrag wird gedreht: erste ue wird Lemma, w wird Übersetzung", () => {
    const e: LexikonEintrag = { w: "Haus", ue: ["mal", "xanî"], niveau: "B1", thema: "Wohnen" };
    const w = basisZuLexisWort(e, "de");
    expect(w.wort).toBe("mal");
    expect(w.uebers).toBe("Haus");
    expect(w.niveau).toBe("B1");
    expect(w.thema).toBe("Wohnen");
  });

  it("de-Eintrag ohne ue → Lemma fällt auf w zurück", () => {
    const w = basisZuLexisWort({ w: "Baum", ue: [] }, "de");
    expect(w.wort).toBe("Baum");
    expect(w.uebers).toBe("Baum");
  });
});

describe("basisZuLexisWort — Wortart/Niveau-Validierung", () => {
  it("gültige Wortart/Niveau bleiben erhalten (verb / C1)", () => {
    const e: LexikonEintrag = { w: "kirin", ue: ["machen"], art: "verb", niveau: "C1" };
    const w = basisZuLexisWort(e, "ku");
    expect(w.art).toBe("verb");
    expect(w.niveau).toBe("C1");
  });

  it("ungültige Wortart/Niveau fallen auf substantiv / A1 zurück", () => {
    const e: LexikonEintrag = { w: "test", ue: ["Test"], art: "irgendwas", niveau: "Z9" };
    const w = basisZuLexisWort(e, "ku");
    expect(w.art).toBe("substantiv");
    expect(w.niveau).toBe("A1");
  });

  it("fehlende Wortart/Niveau ergeben substantiv / A1", () => {
    const w = basisZuLexisWort({ w: "y", ue: ["Y"] }, "ku");
    expect(w.art).toBe("substantiv");
    expect(w.niveau).toBe("A1");
    expect(w.quelle).toBe("starter");
    expect(w.favorit).toBe(false);
  });
});

describe("parseEigeneListe — JSON-Eingabe", () => {
  it("Array mit vollständigen Feldern", () => {
    const r = parseEigeneListe('[{"wort":"av","uebers":"Wasser","thema":"Natur"}]');
    expect(r).toEqual([{ wort: "av", uebers: "Wasser", thema: "Natur" }]);
  });

  it("Kurzfeld-Aliase w/ue werden erkannt, thema bleibt undefined", () => {
    const r = parseEigeneListe('[{"w":"roj","ue":"Tag"}]');
    expect(r).toHaveLength(1);
    expect(r[0].wort).toBe("roj");
    expect(r[0].uebers).toBe("Tag");
    expect(r[0].thema).toBeUndefined();
  });

  it("Alias \"uebersetzung\" wird als uebers erkannt", () => {
    expect(parseEigeneListe('[{"wort":"x","uebersetzung":"X-lang"}]')[0].uebers).toBe("X-lang");
  });

  it("Einträge ohne wort oder uebers werden herausgefiltert", () => {
    const r = parseEigeneListe(
      '[{"wort":"a","uebers":""},{"wort":"","uebers":"B"},{"wort":"c","uebers":"C"}]',
    );
    expect(r).toEqual([{ wort: "c", uebers: "C", thema: undefined }]);
  });

  it("kaputtes JSON ergibt eine leere Liste", () => {
    expect(parseEigeneListe('[{"wort": kaputt}')).toEqual([]);
  });
});

describe("parseEigeneListe — CSV/TSV-Eingabe", () => {
  it("Semikolon-Trennung mit Kopfzeile (wort wird übersprungen)", () => {
    const r = parseEigeneListe("wort;uebersetzung;thema\nav;Wasser;Natur\nroj;Tag");
    expect(r).toEqual([
      { wort: "av", uebers: "Wasser", thema: "Natur" },
      { wort: "roj", uebers: "Tag", thema: undefined },
    ]);
  });

  it("Tabulator hat Vorrang vor anderen Trennern", () => {
    const r = parseEigeneListe("av\tWasser;X");
    expect(r).toEqual([{ wort: "av", uebers: "Wasser;X", thema: undefined }]);
  });

  it("Komma als Standard-Trenner, Zeilen mit < 2 Feldern fallen weg", () => {
    const r = parseEigeneListe("onlyone\nav,Wasser");
    expect(r).toEqual([{ wort: "av", uebers: "Wasser", thema: undefined }]);
  });

  it("leeres thema-Feld wird zu undefined", () => {
    expect(parseEigeneListe("av;Wasser;")[0].thema).toBeUndefined();
  });
});

describe("parseEigeneListe — Leereingaben", () => {
  it("leerer String ergibt eine leere Liste", () => {
    expect(parseEigeneListe("")).toEqual([]);
  });

  it("nur Whitespace ergibt eine leere Liste", () => {
    expect(parseEigeneListe("   \n  \t ")).toEqual([]);
  });
});

describe("Basis-Lexikon-Fallback ohne geladenes Asset (kein fetch)", () => {
  it("basisLexikonSync liefert null, solange nichts geladen ist", () => {
    expect(basisLexikonSync("ku")).toBeNull();
    expect(basisLexikonSync("de")).toBeNull();
    expect(basisLexikonSync("tr")).toBeNull();
  });

  it("sucheBasis liefert eine leere Liste, solange nichts geladen ist", () => {
    expect(sucheBasis("ku", "av")).toEqual([]);
    expect(sucheBasis("ku", "")).toEqual([]);
  });

  it("basisBeispiel liefert null, solange keine Beispiele geladen sind", () => {
    expect(basisBeispiel("av")).toBeNull();
  });
});
