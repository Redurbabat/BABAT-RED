import { describe, it, expect, beforeEach } from "vitest";
import {
  wortzahl,
  unbekannteWoerter,
  speichereText,
  setzeKorrektur,
  loescheText,
  leseTexte,
} from "./WritingService";
import { createDefaultDB } from "../../../../database/schema";
import type { LexisWort } from "../../../../database/schema";

/* ✍️ RED Lexis Schreiben — Unit-Tests der reinen Analyse-Funktionen
 * (wortzahl/unbekannteWoerter) und der Text-Mutatoren/-Leser gegen eine
 * frische createDefaultDB() (redOs.lexis self-heal via lex()).
 *
 * Erwartete Werte aus dem Quellcode abgeleitet:
 *   - TOKEN_RE matcht Unicode-Wörter (Buchstaben, Marks, Apostroph, Bindestrich);
 *     ein Token beginnt IMMER mit einem Buchstaben, reine Zahlen zählen NICHT.
 *   - unbekannteWoerter: normalisiert (lowercase/NFC), dedupliziert
 *     case-insensitiv, überspringt n.length < 2, gibt die Original-Schreibung
 *     zurück, kappt bei max. Das Basis-Lexikon ist im Test NICHT geladen
 *     (basisLexikonSync → null, kein fetch), daher hängt das Ergebnis nur an
 *     `eigene` — vollständig deterministisch.
 */

/** Minimales LexisWort — nur `wort` wird von unbekannteWoerter gelesen. */
function w(wort: string): LexisWort {
  return {
    id: wort, wort, uebers: "", art: "substantiv", niveau: "A1", thema: "",
    bsp: "", bspUebers: "", favorit: false, notiz: "", quelle: "eigen",
  };
}

beforeEach(() => localStorage.clear());

/* ============================================================ */
describe("wortzahl", () => {
  it("zählt buchstaben-basierte Tokens", () => {
    expect(wortzahl("hello world")).toBe(2);
  });

  it("leerer/whitespace-Text ergibt 0", () => {
    expect(wortzahl("")).toBe(0);
    expect(wortzahl("   \n\t ")).toBe(0);
  });

  it("Interpunktion trennt, zählt aber nicht mit", () => {
    expect(wortzahl("Roj baş, hevalno!")).toBe(3);
  });

  it("Apostroph und Bindestrich bleiben Teil eines Wortes", () => {
    expect(wortzahl("don't co-op")).toBe(2);
  });

  it("reine Zahlen sind keine Wörter (Token muss mit Buchstabe beginnen)", () => {
    expect(wortzahl("123 456")).toBe(0);
    expect(wortzahl("3 Äpfel")).toBe(1);
  });

  it("Invariante: nie negativ und höchstens so viele wie whitespace-getrennte Teile", () => {
    const text = "Ez  dixwazim   av vexwim";
    const wz = wortzahl(text);
    expect(wz).toBeGreaterThanOrEqual(0);
    expect(wz).toBeLessThanOrEqual(text.split(/\s+/).filter(Boolean).length);
    expect(wz).toBe(4);
  });
});

/* ============================================================ */
describe("unbekannteWoerter", () => {
  it("liefert nur die Wörter, die nicht im eigenen Wortschatz stehen (Original-Schreibung)", () => {
    const res = unbekannteWoerter("Roj bash roj hello", [w("hello")], "test");
    expect(res).toEqual(["Roj", "bash"]);
  });

  it("dedupliziert case-insensitiv und behält die erste Schreibweise", () => {
    const res = unbekannteWoerter("Apfel apfel APFEL", [], "test");
    expect(res).toEqual(["Apfel"]);
  });

  it("bekannte Wörter werden case-insensitiv ausgeschlossen", () => {
    const res = unbekannteWoerter("av AV Av", [w("aV")], "test");
    expect(res).toEqual([]);
  });

  it("überspringt Tokens mit weniger als 2 Zeichen", () => {
    expect(unbekannteWoerter("a I x", [], "test")).toEqual([]);
    expect(unbekannteWoerter("ab a cd", [], "test")).toEqual(["ab", "cd"]);
  });

  it("kappt bei max", () => {
    const res = unbekannteWoerter("eins zwei drei vier", [], "test", 2);
    expect(res).toHaveLength(2);
    expect(res).toEqual(["eins", "zwei"]);
  });

  it("gemappte Sprache (kurmanci → ku) ohne geladenes Basis-Lexikon verhält sich wie ohne Basis", () => {
    // basisLexikonSync ist im Test leer → nur `eigene` zählt.
    const res = unbekannteWoerter("mal roj", [w("roj")], "kurmanci");
    expect(res).toEqual(["mal"]);
  });

  it("leerer Text ergibt leere Liste", () => {
    expect(unbekannteWoerter("", [], "test")).toEqual([]);
  });
});

/* ============================================================ */
describe("speichereText / leseTexte (Mutator + Leser)", () => {
  it("frische DB hat keine Texte", () => {
    const db = createDefaultDB();
    expect(leseTexte(db)).toEqual([]);
  });

  it("legt einen neuen Text an, neueste zuerst (unshift)", () => {
    const db = createDefaultDB();
    speichereText("de", "Erster", "Inhalt eins")(db);
    speichereText("de", "Zweiter", "Inhalt zwei")(db);
    const texte = leseTexte(db);
    expect(texte).toHaveLength(2);
    expect(texte[0].titel).toBe("Zweiter");
    expect(texte[1].titel).toBe("Erster");
    expect(texte[0].sprache).toBe("de");
    expect(typeof texte[0].id).toBe("string");
    expect(texte[0].erstellt).toBe(texte[0].bearbeitet);
  });

  it("leerer Titel wird zu \"Ohne Titel\"", () => {
    const db = createDefaultDB();
    speichereText("de", "   ", "Text")(db);
    expect(leseTexte(db)[0].titel).toBe("Ohne Titel");
  });

  it("filtert nach Sprache", () => {
    const db = createDefaultDB();
    speichereText("de", "DE-Text", "x")(db);
    speichereText("kurmanci", "KU-Text", "y")(db);
    expect(leseTexte(db, "de")).toHaveLength(1);
    expect(leseTexte(db, "de")[0].titel).toBe("DE-Text");
    expect(leseTexte(db, "kurmanci")).toHaveLength(1);
    expect(leseTexte(db)).toHaveLength(2);
  });

  it("aktualisiert per id statt neu anzulegen (id stabil)", () => {
    const db = createDefaultDB();
    speichereText("de", "Original", "alt")(db);
    const id = leseTexte(db)[0].id;
    speichereText("de", "Geändert", "neu", id)(db);
    const texte = leseTexte(db);
    expect(texte).toHaveLength(1);
    expect(texte[0].id).toBe(id);
    expect(texte[0].titel).toBe("Geändert");
    expect(texte[0].text).toBe("neu");
  });

  it("leerer Titel beim Update behält den alten Titel", () => {
    const db = createDefaultDB();
    speichereText("de", "Behalten", "alt")(db);
    const id = leseTexte(db)[0].id;
    speichereText("de", "   ", "neu", id)(db);
    expect(leseTexte(db)[0].titel).toBe("Behalten");
    expect(leseTexte(db)[0].text).toBe("neu");
  });

  it("kappt die Liste bei 100 Texten", () => {
    const db = createDefaultDB();
    for (let i = 0; i < 101; i++) speichereText("de", "T" + i, "x")(db);
    expect(leseTexte(db)).toHaveLength(100);
  });
});

/* ============================================================ */
describe("setzeKorrektur", () => {
  it("setzt die Korrektur am passenden Text", () => {
    const db = createDefaultDB();
    speichereText("de", "T", "x")(db);
    const id = leseTexte(db)[0].id;
    setzeKorrektur(id, "So ist es richtig")(db);
    expect(leseTexte(db)[0].korrektur).toBe("So ist es richtig");
  });

  it("unbekannte id ist ein No-Op (wirft nicht)", () => {
    const db = createDefaultDB();
    speichereText("de", "T", "x")(db);
    expect(() => setzeKorrektur("gibt-es-nicht", "y")(db)).not.toThrow();
    expect(leseTexte(db)[0].korrektur).toBeUndefined();
  });
});

/* ============================================================ */
describe("loescheText", () => {
  it("entfernt genau den Text mit der id", () => {
    const db = createDefaultDB();
    speichereText("de", "Behalten", "a")(db);
    speichereText("de", "Weg", "b")(db);
    const weg = leseTexte(db).find((t) => t.titel === "Weg")!;
    loescheText(weg.id)(db);
    const rest = leseTexte(db);
    expect(rest).toHaveLength(1);
    expect(rest[0].titel).toBe("Behalten");
  });

  it("unbekannte id ändert nichts", () => {
    const db = createDefaultDB();
    speichereText("de", "T", "x")(db);
    loescheText("gibt-es-nicht")(db);
    expect(leseTexte(db)).toHaveLength(1);
  });
});
