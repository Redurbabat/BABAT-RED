import { describe, expect, it } from "vitest";
import { createDefaultDB } from "../../../../database/schema";
import { importiereKartenJson, kartenJsonVorschau, leseKartenJson } from "./KartenJsonImportService";

describe("lokaler additiver JSON-Kartenimport", () => {
  it("validiert den alten JSON-Aufbau und ignoriert fremde IDs, Fächer und Lernstände", () => {
    const result = leseKartenJson(JSON.stringify({ karten: [{ id: "overwrite", fachId: "foreign", front: "Test", back: "Antwort", emoji: "👨‍👩‍👧‍👦❤️extra", tags: [" A ", "A", 42, ""], srsWdh: 999 }, null, { front: " ", back: "x" }] }));
    expect(result).toEqual({ karten: [{ front: "Test", back: "Antwort", emoji: "👨‍👩‍👧‍👦❤️", tags: ["A"] }], ungueltig: 2 });
  });
  it.each(["null", "[]", "{}", "kaputt", '{"karten":{}}'])("lehnt kaputte Container ohne Datenmutation ab (%s)", text => expect(() => leseKartenJson(text)).toThrow());
  it("lehnt zu grosse Mengen ab, statt heimlich den Rest abzuschneiden", () => {
    expect(() => leseKartenJson(JSON.stringify({ karten: Array.from({ length: 2001 }, () => ({ front: "x", back: "y" })) }))).toThrow("2000");
    expect(() => leseKartenJson(" ".repeat(2 * 1024 * 1024 + 1))).toThrow("2 MiB");
  });
  it("zeigt Duplikate/abweichende Antworten vorher an und erhält bestehende SRS-Felder", () => {
    const db = createDefaultDB();
    db.flashcards = [{ id: "old", fachId: "", front: "Bestehend", back: "Original", srsWdh: 9, srsIntervall: 42 }];
    const text = JSON.stringify({ karten: [{ front: " bestehend ", back: "Nicht überschreiben" }, { front: "Neu", back: "Antwort", tags: ["test"] }, { front: "NEU", back: "Andere Antwort" }] });
    const parsed = leseKartenJson(text), before = structuredClone(db);
    expect(kartenJsonVorschau(db, parsed.karten)).toEqual({ neu: 1, uebersprungen: 2, abweichend: 2 });
    expect(db).toEqual(before);
    const plan = importiereKartenJson(text, "");
    plan.mutator(db);
    expect(db.flashcards[0]).toEqual(before.flashcards[0]);
    expect(db.flashcards).toHaveLength(2);
    expect(db.flashcards[1]).toEqual({ id: expect.any(String), fachId: "", front: "Neu", back: "Antwort", tags: ["test"] });
    expect(plan.ergebnis).toEqual({ neu: 1, uebersprungen: 2, abweichend: 2 });
    plan.mutator(db);
    expect(plan.ergebnis.neu).toBe(0);
    expect(db.flashcards).toHaveLength(2);
  });
  it("prüft beim Anwenden erneut und erzeugt keine verwaisten Fachverweise", () => {
    const db = createDefaultDB();
    const before = structuredClone(db);
    const plan = importiereKartenJson('{"karten":[{"front":"Test","back":"Antwort"}]}', "missing");
    expect(() => plan.mutator(db)).toThrow("Fach");
    expect(db).toEqual(before);
  });
});
