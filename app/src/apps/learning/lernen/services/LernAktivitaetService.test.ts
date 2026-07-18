import { describe, it, expect } from "vitest";
import type { DB, LexisSprache } from "../../../../database/schema";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { zaehleKartenLernung, lernAktivitaetProTag } from "./LernAktivitaetService";

/* Unit-Tests fuer die Tages-Zaehlung der Lern-Aktivitaet.
 * zaehleKartenLernung = Mutator (in-place via ros), lernAktivitaetProTag = Leser. */

const isoVorTagen = (n: number): string => iso(new Date(Date.now() - n * 86400000));

/** Minimale, typ-korrekte LEXIS-Sprache nur mit lernVerlauf. */
function sprache(lernVerlauf: Record<string, number>): LexisSprache {
  return {
    code: "kurmanci",
    woerter: [],
    streak: 0,
    letzterLerntag: "",
    xp: 0,
    alphabetGelernt: [],
    lernVerlauf,
  };
}

/* ============================================================ */
describe("zaehleKartenLernung", () => {
  it("legt redOs selbstheilend an und zaehlt den heutigen Tag hoch", () => {
    const d: DB = createDefaultDB(); // redOs ist noch undefined
    zaehleKartenLernung(d);
    const heute = iso(new Date());
    expect(d.redOs).toBeDefined();
    expect(d.redOs!.lernAktivitaet).toBeDefined();
    expect(d.redOs!.lernAktivitaet![heute]).toBe(1);
  });

  it("erhoeht den Zaehler bei jedem Aufruf um genau 1", () => {
    const d: DB = createDefaultDB();
    zaehleKartenLernung(d);
    zaehleKartenLernung(d);
    zaehleKartenLernung(d);
    const heute = iso(new Date());
    expect(d.redOs!.lernAktivitaet![heute]).toBe(3);
  });

  it("kappt Eintraege aelter als 400 Tage, juengere bleiben erhalten", () => {
    const d: DB = createDefaultDB();
    d.redOs = createDefaultRedOs();
    const alt = isoVorTagen(500);
    const juengst = isoVorTagen(10);
    d.redOs.lernAktivitaet = { [alt]: 5, [juengst]: 2 };

    zaehleKartenLernung(d);
    const heute = iso(new Date());

    expect(d.redOs.lernAktivitaet![alt]).toBeUndefined(); // ueber 400 Tage -> gekappt
    expect(d.redOs.lernAktivitaet![juengst]).toBe(2); // bleibt unveraendert
    expect(d.redOs.lernAktivitaet![heute]).toBe(1); // heute frisch gezaehlt
  });
});

/* ============================================================ */
describe("lernAktivitaetProTag", () => {
  it("liefert eine leere Map fuer die Default-DB (kein redOs)", () => {
    expect(lernAktivitaetProTag(createDefaultDB())).toEqual({});
  });

  it("uebernimmt die reine Karten-Aktivitaet unveraendert", () => {
    const d: DB = createDefaultDB();
    d.redOs = createDefaultRedOs();
    d.redOs.lernAktivitaet = { "2026-01-10": 2, "2026-01-11": 3 };
    expect(lernAktivitaetProTag(d)).toEqual({ "2026-01-10": 2, "2026-01-11": 3 });
  });

  it("addiert Quiz-Verlauf (gesamt, mindestens 1) und LEXIS-lernVerlauf dazu", () => {
    const d: DB = createDefaultDB();
    d.redOs = createDefaultRedOs();
    d.redOs.lernAktivitaet = { "2026-01-10": 2, "2026-01-11": 3 };
    d.redOs.quizVerlauf = [{ id: "q1", fachId: "f1", datum: "2026-01-10", richtig: 5, gesamt: 8 }];
    d.redOs.lexis = {
      aktiv: "kurmanci",
      tagesziel: 5,
      sprachen: { kurmanci: sprache({ "2026-01-11": 4, "2026-01-12": 1 }) },
    };
    expect(lernAktivitaetProTag(d)).toEqual({
      "2026-01-10": 10, // 2 + gesamt 8
      "2026-01-11": 7, // 3 + LEXIS 4
      "2026-01-12": 1, // nur LEXIS
    });
  });

  it("zaehlt ein Quiz mit gesamt 0 als mindestens 1", () => {
    const d: DB = createDefaultDB();
    d.redOs = createDefaultRedOs();
    d.redOs.quizVerlauf = [{ id: "q", fachId: "f", datum: "2026-01-05", richtig: 0, gesamt: 0 }];
    expect(lernAktivitaetProTag(d)).toEqual({ "2026-01-05": 1 });
  });

  it("veraendert den DB-Zustand beim Lesen nicht", () => {
    const d: DB = createDefaultDB();
    d.redOs = createDefaultRedOs();
    d.redOs.lernAktivitaet = { "2026-01-10": 2 };
    d.redOs.quizVerlauf = [{ id: "q", fachId: "f", datum: "2026-01-10", richtig: 1, gesamt: 4 }];

    lernAktivitaetProTag(d);

    expect(d.redOs.lernAktivitaet).toEqual({ "2026-01-10": 2 });
    expect(d.redOs.quizVerlauf).toHaveLength(1);
  });
});
