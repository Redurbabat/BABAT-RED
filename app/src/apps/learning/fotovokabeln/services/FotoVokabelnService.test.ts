import { describe, expect, it } from "vitest";
import type { DB } from "../../../../database/schema";
import { baueQuizRunde, leseFotoFortschritt, toggleGelernt, zaehleQuizAntwort, type FotoWort } from "./FotoVokabelnService";
import { createDefaultDB } from "../../../../database/schema";
import { lexSprache } from "../../lexis/services/LexisService";
import { leseLernItems, leseVersuche } from "../../lexis/services/LernItemService";

/* Welle L1: Fortschritts-Schicht (selbstheilend) + Quiz-Rundenbau. */

const leereDb = () => ({}) as unknown as DB;

const wort = (id: string): FotoWort => ({ id, wort: id, fr: id, en: id, kategorie: "test" });

describe("FotoVokabelnService", () => {
  it("liest leeren Fortschritt aus einer leeren DB (selbstheilend)", () => {
    const f = leseFotoFortschritt(leereDb());
    expect(f.gelernt).toEqual([]);
    expect(f.richtig).toBe(0);
    expect(f.falsch).toBe(0);
  });

  it("toggleGelernt markiert und entmarkiert", () => {
    const db = leereDb();
    toggleGelernt("haus")(db);
    expect(leseFotoFortschritt(db).gelernt).toEqual(["haus"]);
    toggleGelernt("hund")(db);
    toggleGelernt("haus")(db);
    expect(leseFotoFortschritt(db).gelernt).toEqual(["hund"]);
  });

  it("zaehleQuizAntwort verbucht richtig/falsch getrennt", () => {
    const db = leereDb();
    zaehleQuizAntwort(true)(db);
    zaehleQuizAntwort(true)(db);
    zaehleQuizAntwort(false)(db);
    const f = leseFotoFortschritt(db);
    expect(f.richtig).toBe(2);
    expect(f.falsch).toBe(1);
  });

  it("baueQuizRunde: 4 Optionen, Ziel enthalten, keine Duplikate", () => {
    const pool = ["a", "b", "c", "d", "e", "f"].map(wort);
    const runde = baueQuizRunde(pool, 5);
    expect(runde).toHaveLength(5);
    for (const { ziel, optionen } of runde) {
      expect(optionen).toHaveLength(4);
      expect(optionen.map((o) => o.id)).toContain(ziel.id);
      expect(new Set(optionen.map((o) => o.id)).size).toBe(4);
    }
  });

  it("baueQuizRunde: unter 4 Wörtern gibt es keine Runde", () => {
    expect(baueQuizRunde(["a", "b", "c"].map(wort), 5)).toEqual([]);
  });

  it("P1: Distraktoren kommen bevorzugt aus derselben Kategorie", () => {
    const pool: FotoWort[] = [
      { ...wort("z1"), kategorie: "tiere" }, { ...wort("z2"), kategorie: "tiere" },
      { ...wort("z3"), kategorie: "tiere" }, { ...wort("z4"), kategorie: "tiere" },
      { ...wort("a1"), kategorie: "essen" }, { ...wort("a2"), kategorie: "essen" },
    ];
    // deterministischer "Zufall" (seedbar, Auftrag §9)
    let n = 0;
    const zufall = () => ((n += 7) % 10) / 10;
    for (const { ziel, optionen } of baueQuizRunde(pool, 6, zufall)) {
      const fremd = optionen.filter((o) => o.id !== ziel.id && o.kategorie !== ziel.kategorie).length;
      const eigeneVerfuegbar = pool.filter((w) => w.id !== ziel.id && w.kategorie === ziel.kategorie).length;
      // Fremd-Kategorie nur, wenn die eigene nicht genug hergibt
      expect(fremd).toBe(Math.max(0, 3 - eigeneVerfuegbar));
    }
  });

  it("P1: Foto-Antwort führt den Lernzustand, wenn das KU-Wort im Wörterbuch steht", () => {
    const db = createDefaultDB();
    lexSprache(db, "kurmanci").woerter.push({
      id: "wku", wort: "mal", uebers: "Haus", art: "substantiv", niveau: "A1",
      thema: "zuhause", bsp: "", bspUebers: "", favorit: false, notiz: "", quelle: "eigen",
    });
    const foto: FotoWort = { ...wort("haus"), ku: "Mal" }; // Gross-/Kleinschreibung egal
    zaehleQuizAntwort(true, foto, true)(db);   // Bild→Wort = Erkennen
    zaehleQuizAntwort(false, foto, false)(db); // Wort→Bild = Abrufen
    const items = leseLernItems(db, "kurmanci");
    expect(items.map((i) => i.skill).sort()).toEqual(["recall", "recognition"]);
    const versuche = leseVersuche(db, "kurmanci");
    expect(versuche.every((v) => v.quelle === "foto")).toBe(true);
    // Zähler laufen weiter wie bisher
    const f = leseFotoFortschritt(db);
    expect(f.richtig).toBe(1);
    expect(f.falsch).toBe(1);
  });

  it("P1: Foto-Antwort ohne Wörterbuch-Treffer zählt nur global", () => {
    const db = createDefaultDB();
    zaehleQuizAntwort(true, { ...wort("haus"), ku: "unbekannt" }, true)(db);
    expect(leseLernItems(db, "kurmanci")).toHaveLength(0);
    expect(leseFotoFortschritt(db).richtig).toBe(1);
  });
});
