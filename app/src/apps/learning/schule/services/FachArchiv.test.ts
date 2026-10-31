import { describe, expect, it } from "vitest";
import { createDefaultDB } from "../../../../database/schema";
import { addFach, toggleFachArchiv } from "./SchuleService";

describe("nicht destruktives Facharchiv", () => {
  it("ändert nur das vorhandene Archivkennzeichen und erhält alle Verweise und Lernstände", () => {
    const db = createDefaultDB();
    db.faecher = [];
    addFach("Synthetisch", "#123456", "semester")(db);
    const fach = db.faecher[0];
    fach.noten.push({ id: "grade", wert: 5.5, gewichtung: 2, titel: "Test", datum: "2026-10-31" });
    db.flashcards = [{ id: "card", front: "Test", back: "Antwort", fachId: fach.id, srsWdh: 7, srsIntervall: 42 }];
    const before = structuredClone(db);
    toggleFachArchiv(fach.id)(db);
    expect(db).toEqual({ ...before, faecher: [{ ...before.faecher[0], archiviert: true }] });
    toggleFachArchiv(fach.id)(db);
    expect(db).toEqual({ ...before, faecher: [{ ...before.faecher[0], archiviert: false }] });
    const after = structuredClone(db);
    toggleFachArchiv("missing")(db);
    expect(db).toEqual(after);
  });
});
