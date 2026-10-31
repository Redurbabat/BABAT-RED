import { describe, expect, it } from "vitest";
import { createDefaultDB } from "../../../../database/schema";
import { faelligeElektroKarten, fuegeAlleElektroKartenHinzu, neueElektroKartenGesamt, calcOhm, calcLeistung, buildPruefung } from "./ElektrikerService";

describe("PR #385: curated electrical flashcards", () => {
  it("does not display infinity for division by zero or return questions for a negative count", () => {
    expect(calcOhm(230, NaN, 0)).toContain("nicht 0");
    expect(calcOhm(230, 0, NaN)).toContain("nicht 0");
    expect(calcLeistung(0, 0, 100, 0)).not.toContain("Infinity");
    expect(buildPruefung(-1)).toEqual([]);
  });
  it("adds only missing cards, preserving existing cards and their SRS state", () => {
    const db = createDefaultDB();
    const anzahl = neueElektroKartenGesamt(db);
    expect(anzahl).toBeGreaterThan(0);
    const mutator = fuegeAlleElektroKartenHinzu();
    mutator(db);
    expect(db.flashcards).toHaveLength(anzahl);
    expect(neueElektroKartenGesamt(db)).toBe(0);
    db.flashcards[0].srsFaellig = "2999-01-01";
    db.flashcards[0].srsWdh = 9;
    const vorher = JSON.stringify(db.flashcards);
    mutator(db);
    expect(JSON.stringify(db.flashcards)).toBe(vorher);
    expect(faelligeElektroKarten(db)).toBe(anzahl - 1);
    db.flashcards.push({ id: "other", front: "⚡ Meine andere Karte", back: "synthetisch", fachId: "" });
    expect(faelligeElektroKarten(db)).toBe(anzahl - 1);
  });
});
