import { describe, expect, it } from "vitest";
import type { DB } from "../../../../database/schema";
import { baueQuizRunde, leseFotoFortschritt, toggleGelernt, zaehleQuizAntwort, type FotoWort } from "./FotoVokabelnService";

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
});
