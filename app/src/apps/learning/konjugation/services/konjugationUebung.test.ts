import { describe, it, expect } from "vitest";
import {
  praesensFormen,
  baueLueckenAufgabe,
  pruefeKonjugation,
  verbHinweis,
} from "./konjugationUebung";

describe("praesensFormen", () => {
  it("regelmaessiges Verb kirin -> di + Stamm + Endungen", () => {
    expect(praesensFormen("kirin")).toEqual([
      "dikim", "dikî", "dike", "dikin", "dikin", "dikin",
    ]);
  });
  it("unregelmaessiges Verb hatin nutzt den Override", () => {
    expect(praesensFormen("hatin")).toEqual([
      "têm", "têyî", "tê", "tên", "tên", "tên",
    ]);
  });
  it("Praefix-Verb vexwarin schiebt di hinter den Praefix", () => {
    expect(praesensFormen("vexwarin")[0]).toBe("vedixwim");
  });
  it("unbekanntes Verb -> leeres Array", () => {
    expect(praesensFormen("gibtsnicht")).toEqual([]);
  });
});

describe("baueLueckenAufgabe", () => {
  it("Seed 0 -> kirin, Person em, richtige Form dikin", () => {
    const a = baueLueckenAufgabe(0);
    expect(a.inf).toBe("kirin");
    expect(a.person).toBe(3);
    expect(a.pronomen).toBe("em");
    expect(a.richtig).toBe("dikin");
    expect(a.formen).toHaveLength(6);
  });
  it("Seed 5 -> dîtin, Person ew, richtige Form dibîne", () => {
    const a = baueLueckenAufgabe(5);
    expect(a.inf).toBe("dîtin");
    expect(a.person).toBe(2);
    expect(a.pronomen).toBe("ew");
    expect(a.richtig).toBe("dibîne");
  });
  it("gleicher Seed liefert dieselbe Aufgabe (deterministisch)", () => {
    expect(baueLueckenAufgabe(7)).toEqual(baueLueckenAufgabe(7));
  });
  it("negativer Seed wird sauber umgeschlagen (kein Index-Fehler)", () => {
    const a = baueLueckenAufgabe(-1);
    expect(a.inf).toBe("karîn");
    expect(a.person).toBe(2);
    expect(a.richtig).toBe("dikare");
  });
});

describe("pruefeKonjugation", () => {
  it("exakte Antwort ist korrekt", () => {
    const r = pruefeKonjugation("dikin", "dikin");
    expect(r).toEqual({ korrekt: true, fastKorrekt: false, distanz: 0 });
  });
  it("Gross-/Kleinschreibung und Leerzeichen werden normalisiert", () => {
    expect(pruefeKonjugation("  DIKIN ", "dikin").korrekt).toBe(true);
  });
  it("eine Editierdistanz daneben -> fastKorrekt (fehlendes Dach)", () => {
    const r = pruefeKonjugation("dikim", "dikin");
    expect(r.korrekt).toBe(false);
    expect(r.fastKorrekt).toBe(true);
    expect(r.distanz).toBe(1);
  });
  it("leere Eingabe ist weder korrekt noch fastKorrekt", () => {
    const r = pruefeKonjugation("", "dikin");
    expect(r).toEqual({ korrekt: false, fastKorrekt: false, distanz: 5 });
  });
  it("kurze Formen (unter 3 Zeichen) bekommen keine Toleranz", () => {
    const r = pruefeKonjugation("te", "tê");
    expect(r.korrekt).toBe(false);
    expect(r.fastKorrekt).toBe(false);
    expect(r.distanz).toBe(1);
  });
  it("leere Ziel-Form -> nie korrekt, Distanz 99", () => {
    expect(pruefeKonjugation("egal", "")).toEqual({ korrekt: false, fastKorrekt: false, distanz: 99 });
  });
});

describe("verbHinweis", () => {
  it("kirin -> transitiv und regelmaessig", () => {
    const h = verbHinweis("kirin");
    expect(h?.transitiv).toBe(true);
    expect(h?.unregelmaessig).toBe(false);
    expect(h?.text).toContain("Transitiv");
    expect(h?.text).toContain("Regelmaessig: di + Stamm (k)");
  });
  it("hatin -> intransitiv und unregelmaessig", () => {
    const h = verbHinweis("hatin");
    expect(h?.transitiv).toBe(false);
    expect(h?.unregelmaessig).toBe(true);
    expect(h?.text).toContain("Unregelmaessiger");
  });
  it("çûn -> intransitiv und regelmaessig", () => {
    const h = verbHinweis("çûn");
    expect(h?.transitiv).toBe(false);
    expect(h?.unregelmaessig).toBe(false);
  });
  it("Eingabe wird getrimmt und kleingeschrieben", () => {
    expect(verbHinweis("  KETIN ")?.transitiv).toBe(false);
  });
  it("unbekanntes Verb -> null", () => {
    expect(verbHinweis("gibtsnicht")).toBeNull();
  });
});
