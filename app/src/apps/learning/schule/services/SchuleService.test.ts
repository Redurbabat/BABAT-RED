import { describe, it, expect } from "vitest";
import {
  fachSchnitt, fachTrend, neededGrade, wunschText, zeugnisText, gradeColor,
  addSemester, addFach, addNote, deleteNote, addHausaufgabe, toggleHausaufgabe,
  deleteHausaufgabe, addPruefung, deletePruefung, updateZeugnis, cyclePrio,
  addStundenplanEintrag,
} from "./SchuleService";
import { createDefaultDB, type Fach, type NoteEintrag } from "../../../../database/schema";

let seq = 0;
function note(wert: number, gewichtung = 1, extra: Partial<NoteEintrag> = {}): NoteEintrag {
  return { id: "n" + seq++, wert, gewichtung, titel: "", datum: "2026-01-01", ...extra };
}
function fach(noten: NoteEintrag[], extra: Partial<Fach> = {}): Fach {
  return { id: "f" + seq++, name: "X", color: "#888", semesterId: "s1", noten, summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 3, ...extra };
}

describe("fachSchnitt", () => {
  it("gewichteter Schnitt, dispensierte ausgenommen", () => {
    expect(fachSchnitt({ noten: [note(6, 1), note(4, 3)] })).toBe((6 + 12) / 4); // 4.5
    expect(fachSchnitt({ noten: [note(6), note(2, 1, { dispensiert: true })] })).toBe(6);
  });
  it("keine Noten → 0", () => {
    expect(fachSchnitt({ noten: [] })).toBe(0);
  });
});

describe("fachTrend", () => {
  it("weniger als 2 Noten → null", () => {
    expect(fachTrend({ noten: [note(5)] })).toBeNull();
  });
  it("erkennt Aufwärtstrend (chronologisch)", () => {
    const t = fachTrend({ noten: [note(4, 1, { datum: "2026-01-01" }), note(5, 1, { datum: "2026-02-01" }), note(6, 1, { datum: "2026-03-01" })] });
    expect(t?.richtung).toBe("auf");
    expect(t?.werte).toEqual([4, 5, 6]);
  });
  it("kleine Differenz → gleich", () => {
    expect(fachTrend({ noten: [note(4.9, 1, { datum: "2026-01-01" }), note(5.0, 1, { datum: "2026-02-01" })] })?.richtung).toBe("gleich");
  });
});

describe("neededGrade / wunschText", () => {
  it("berechnet nötige Note", () => {
    // aktuell 1 Note 4 (Gew. 1), Wunsch 5, nächste Gew. 1 → (5*2 - 4)/1 = 6
    expect(neededGrade(fach([note(4)]), 5, 1)).toBe(6);
  });
  it("nextWeight 0 → null", () => {
    expect(neededGrade(fach([note(4)]), 5, 0)).toBeNull();
  });
  it("Text: nicht erreichbar / erreicht / konkret", () => {
    expect(wunschText(fach([note(2)]), 6, 1)).toContain("nicht mehr erreichbar");
    expect(wunschText(fach([note(6)]), 3, 1)).toContain("bereits erreicht");
    expect(wunschText(fach([note(4)]), 4.5, 1)).toContain("brauchst");
  });
});

describe("zeugnisText", () => {
  it("ohne Ziel → leer", () => {
    expect(zeugnisText(fach([note(5)]))).toBe("");
  });
  it("mit Ziel gibt Empfehlung", () => {
    const f = fach([note(4)], { zeugnisziel: "5", zeugnisAnzahl: 2 });
    expect(zeugnisText(f)).toContain("nächsten 2 Noten");
  });
});

describe("gradeColor", () => {
  it("liefert je Notenbereich eine Farbe", () => {
    expect(gradeColor(1.5)).toBe("#ef4444");
    expect(gradeColor(6)).toBe("#1d4ed8");
    expect(typeof gradeColor(4)).toBe("string");
  });
});

describe("Mutatoren (auf frischer DB)", () => {
  it("addSemester + addFach + addNote füllen die DB", () => {
    const db = createDefaultDB();
    addSemester("HS26", "3a")(db);
    const semId = db.semester[0].id;
    addFach("Mathe", "#123456", semId, "📐")(db);
    const fId = db.faecher[0].id;
    addNote(fId, 5.5, 2, "Prüfung 1", "2026-03-01", "Prüfung")(db);
    expect(db.faecher[0].name).toBe("Mathe");
    expect(db.faecher[0].icon).toBe("📐");
    expect(db.faecher[0].noten.length).toBe(1);
    expect(fachSchnitt(db.faecher[0])).toBe(5.5);
  });
  it("deleteNote entfernt gezielt", () => {
    const db = createDefaultDB();
    addSemester("S", "")(db);
    addFach("Bio", "#0a0", db.semester[0].id)(db);
    const fId = db.faecher[0].id;
    addNote(fId, 4, 1, "a", "2026-01-01")(db);
    addNote(fId, 6, 1, "b", "2026-02-01")(db);
    const noteId = db.faecher[0].noten[0].id;
    deleteNote(fId, noteId)(db);
    expect(db.faecher[0].noten.map((n) => n.wert)).toEqual([6]);
  });
  it("updateZeugnis setzt Ziel + Anzahl", () => {
    const db = createDefaultDB();
    addSemester("S", "")(db);
    addFach("Chemie", "#00a", db.semester[0].id)(db);
    updateZeugnis(db.faecher[0].id, "5", 4)(db);
    expect(db.faecher[0].zeugnisziel).toBe("5");
    expect(db.faecher[0].zeugnisAnzahl).toBe(4);
  });
  it("Hausaufgaben: anlegen, umschalten, löschen", () => {
    const db = createDefaultDB();
    addHausaufgabe("Blatt 3", "", "2026-07-20")(db);
    const id = db.hausaufgaben[0].id;
    expect(db.hausaufgaben[0].done).toBe(false);
    toggleHausaufgabe(id)(db);
    expect(db.hausaufgaben[0].done).toBe(true);
    deleteHausaufgabe(id)(db);
    expect(db.hausaufgaben.length).toBe(0);
  });
  it("Prüfungen: anlegen und löschen", () => {
    const db = createDefaultDB();
    addPruefung("", "Test", "2026-08-01", 2)(db);
    expect(db.pruefungen.length).toBe(1);
    expect(db.pruefungen[0].gew).toBe(2);
    deletePruefung(db.pruefungen[0].id)(db);
    expect(db.pruefungen.length).toBe(0);
  });
});

describe("fachTrend — Abwärtstrend (Edge-Case)", () => {
  it("erkennt fallende Noten chronologisch (Schweizer: tiefer = schlechter)", () => {
    const t = fachTrend({ noten: [note(6, 1, { datum: "2026-01-01" }), note(4, 1, { datum: "2026-02-01" })] });
    expect(t?.richtung).toBe("ab");
    expect(t?.werte).toEqual([6, 4]); // chronologisch, nicht nach Wert
    expect(t?.delta).toBeLessThan(0);
  });
});

describe("zeugnisText (weitere Zweige)", () => {
  it("meldet unerreichbar bzw. bereits erreicht", () => {
    expect(zeugnisText(fach([note(2)], { zeugnisziel: "6", zeugnisAnzahl: 1 }))).toContain("nicht mehr erreichbar");
    expect(zeugnisText(fach([note(6)], { zeugnisziel: "3", zeugnisAnzahl: 1 }))).toContain("bereits erreicht");
  });
});

describe("addStundenplanEintrag (Edge-Case)", () => {
  it("ersetzt einen bestehenden Eintrag derselben Tag/Stunde statt zu duplizieren", () => {
    const db = createDefaultDB();
    addStundenplanEintrag(0, 1, "Mathe", "A1", "K", "#111")(db);
    addStundenplanEintrag(0, 1, "Deutsch", "B2", "L", "#222")(db);
    const slot = db.stundenplan.filter((s) => s.tag === 0 && s.stunde === 1);
    expect(slot.length).toBe(1);
    expect(slot[0].name).toBe("Deutsch");
  });
});

describe("cyclePrio (Edge-Case)", () => {
  it("Wraparound hoch → niedrig → mittel → hoch; unbekannte id ist ein No-Op", () => {
    const db = createDefaultDB();
    db.todos.push({ id: "t1", text: "x", done: false, prio: "hoch" });
    cyclePrio("t1")(db);
    expect(db.todos[0].prio).toBe("niedrig");
    cyclePrio("t1")(db);
    expect(db.todos[0].prio).toBe("mittel");
    cyclePrio("t1")(db);
    expect(db.todos[0].prio).toBe("hoch");
    expect(() => cyclePrio("fehlt")(db)).not.toThrow();
    expect(db.todos[0].prio).toBe("hoch"); // unverändert
  });
});
