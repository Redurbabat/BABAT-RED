import { describe, it, expect } from "vitest";
import { buildExamBlueprint, evaluateExamAnswer, summarizeExam, type ExamEvaluation } from "./ExamService";
import { createDefaultDB, type Fach, type Flashcard } from "../../../database/schema";

function fach(id: string, name: string): Fach {
  return { id, name, color: "#888", semesterId: "s", noten: [], summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 3 };
}
function card(id: string, fachId: string, front: string, back: string): Flashcard {
  return { id, fachId, front, back };
}
function ev(score: number): ExamEvaluation {
  return { score, label: "", feedback: "", missingTerms: [], matchedTerms: [] };
}

describe("evaluateExamAnswer", () => {
  it("leere Antwort → 0 / Leer", () => {
    const r = evaluateExamAnswer("", "Spannung Widerstand Strom");
    expect(r.score).toBe(0);
    expect(r.label).toBe("Leer");
    expect(r.matchedTerms).toEqual([]);
  });
  it("volle Deckung → hohe Punktzahl / prüfungsreif", () => {
    const r = evaluateExamAnswer("Spannung Widerstand Strom Leistung", "Spannung Widerstand Strom Leistung");
    expect(r.score).toBe(100);
    expect(r.label).toBe("Pruefungsreif");
    expect(r.matchedTerms.length).toBe(4);
  });
  it("teilweise Deckung → mittlere Punktzahl, fehlende Begriffe gelistet", () => {
    const r = evaluateExamAnswer("Spannung Strom", "Spannung Widerstand Strom Leistung");
    expect(r.score).toBe(50);
    expect(r.label).toBe("Luecken");
    expect(r.missingTerms).toContain("widerstand");
    expect(r.missingTerms).toContain("leistung");
  });
});

describe("summarizeExam", () => {
  it("leer → nicht gestartet", () => {
    expect(summarizeExam([])).toEqual({ average: 0, passed: false, label: "Nicht gestartet" });
  });
  it("Durchschnitt ≥ 85 → Note-6-Kurs, bestanden", () => {
    const r = summarizeExam([ev(90), ev(80)]);
    expect(r.average).toBe(85);
    expect(r.passed).toBe(true);
    expect(r.label).toBe("Note-6-Kurs");
  });
  it("Durchschnitt 70 → bestanden", () => {
    expect(summarizeExam([ev(70), ev(70)]).label).toBe("Bestanden");
  });
  it("Durchschnitt 50 → nacharbeiten, nicht bestanden", () => {
    const r = summarizeExam([ev(60), ev(40)]);
    expect(r.passed).toBe(false);
    expect(r.label).toBe("Nacharbeiten");
  });
});

describe("buildExamBlueprint", () => {
  it("baut Fragen aus Karten des Fachs", () => {
    const db = createDefaultDB();
    db.faecher = [fach("m", "Mathe")];
    db.flashcards = [card("c1", "m", "Was ist π?", "Kreiszahl ≈ 3.14"), card("c2", "m", "Ohm?", "U=R·I")];
    const bp = buildExamBlueprint(db, "m", 8);
    expect(bp.fachName).toBe("Mathe");
    expect(bp.questions.length).toBe(2);
    expect(bp.questions[0].prompt.startsWith("Erklaere:")).toBe(true);
    expect(bp.focus).toContain("Active Recall");
    expect(bp.minutes).toBeGreaterThanOrEqual(10);
  });
  it("respektiert das Limit", () => {
    const db = createDefaultDB();
    db.faecher = [fach("m", "Mathe")];
    db.flashcards = Array.from({ length: 12 }, (_, i) => card("c" + i, "m", "F" + i, "B" + i));
    expect(buildExamBlueprint(db, "m", 5).questions.length).toBe(5);
  });
});
