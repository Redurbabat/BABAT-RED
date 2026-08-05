import { describe, it, expect } from "vitest";
import { examFragenMarkdown, examFragenCsvZeilen, examDateiname, EXAM_CSV_KOPF } from "./ExamExport";
import type { ExamBlueprint, ExamQuestion } from "./ExamService";

function frage(id: string, prompt: string, expected: string, skill: string, origin: string): ExamQuestion {
  return { id, source: "card", fachId: "m", prompt, expected, skill, origin };
}

const BP: ExamBlueprint = {
  fachId: "m",
  fachName: "Mathe",
  title: "Mock Exam: Mathe",
  questions: [
    frage("card-c1", "Erklaere: Ohm", "U=R*I", "Recall", "Karte 1"),
    frage("note-0-x", "Transferfrage: Was bedeutet x?", "Antwort x", "Verstehen", "Notiz A"),
  ],
  minutes: 10,
  focus: ["Active Recall", "Notiz-Transfer"],
};

describe("examFragenMarkdown", () => {
  it("enthaelt Titel, Meta-Zeile und Fokus", () => {
    const md = examFragenMarkdown(BP);
    expect(md.startsWith("# Mock Exam: Mathe\n")).toBe(true);
    expect(md).toContain("_Fach: Mathe · 2 Fragen · 10 min_");
    expect(md).toContain("Fokus: Active Recall, Notiz-Transfer");
    expect(md.endsWith("\n")).toBe(true);
  });
  it("nummeriert jede Frage mit Skill, Herkunft und Musterantwort", () => {
    const md = examFragenMarkdown(BP);
    expect(md).toContain("## 1. Erklaere: Ohm");
    expect(md).toContain("- Skill: Recall");
    expect(md).toContain("- Herkunft: Karte 1");
    expect(md).toContain("**Musterantwort:** U=R*I");
    expect(md).toContain("## 2. Transferfrage: Was bedeutet x?");
    expect(md).toContain("**Musterantwort:** Antwort x");
  });
  it("nutzt Singular und laesst die Fokus-Zeile bei leerem Fokus weg", () => {
    const md = examFragenMarkdown({ ...BP, questions: [BP.questions[0]], minutes: 5, focus: [] });
    expect(md).toContain("_Fach: Mathe · 1 Frage · 5 min_");
    expect(md).not.toContain("Fokus:");
  });
});

describe("examFragenCsvZeilen", () => {
  it("baut eine Zeile je Frage in Kopf-Reihenfolge", () => {
    const zeilen = examFragenCsvZeilen(BP);
    expect(zeilen.length).toBe(2);
    expect(zeilen[0]).toEqual(["1", "Erklaere: Ohm", "U=R*I", "Recall", "Karte 1"]);
    expect(zeilen[1]).toEqual(["2", "Transferfrage: Was bedeutet x?", "Antwort x", "Verstehen", "Notiz A"]);
  });
  it("Kopf deckt Frage, Musterantwort und Skill ab", () => {
    expect(EXAM_CSV_KOPF).toContain("Frage");
    expect(EXAM_CSV_KOPF).toContain("Musterantwort");
    expect(EXAM_CSV_KOPF).toContain("Skill");
  });
  it("leerer Blueprint → keine Zeilen", () => {
    expect(examFragenCsvZeilen({ ...BP, questions: [] })).toEqual([]);
  });
});

describe("examDateiname", () => {
  it("slugifiziert den Fachnamen und haengt die Endung an", () => {
    expect(examDateiname(BP, "md")).toBe("mock-exam-mathe.md");
    expect(examDateiname({ ...BP, fachName: "Alle Faecher" }, "csv")).toBe("mock-exam-alle-faecher.csv");
  });
  it("entfernt Umlaute/Sonderzeichen und faellt bei leerem Fach zurueck", () => {
    expect(examDateiname({ ...BP, fachName: "Physik & Chemie" }, "md")).toBe("mock-exam-physik-chemie.md");
    expect(examDateiname({ ...BP, fachName: "" }, "md")).toBe("mock-exam.md");
  });
});
