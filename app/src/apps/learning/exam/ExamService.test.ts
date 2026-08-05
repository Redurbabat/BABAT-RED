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
  it("nicht-leere, aber komplett falsche Antwort → Mindestwert 5 / Unsicher (nicht 0/Leer)", () => {
    const r = evaluateExamAnswer("xyz abc", "Spannung Widerstand Strom");
    expect(r.score).toBe(5); // max(5, …) greift, damit sich „falsch" von „leer" (0) unterscheidet
    expect(r.label).toBe("Unsicher");
    expect(r.matchedTerms).toEqual([]);
  });
  it("Längen-Bonus hebt den Score über die reine Deckung", () => {
    const kurz = evaluateExamAnswer("alpha gamma", "alpha beta gamma delta"); // 50 % Deckung, < 40 Zeichen
    const lang = evaluateExamAnswer("alpha gamma sowieso vollstaendig ausformuliert", "alpha beta gamma delta"); // 50 % Deckung, ≥ 40 Zeichen
    expect(kurz.score).toBe(50);
    expect(lang.score).toBe(62); // 50 % Deckung + 12 % Längen-Bonus
    expect(lang.score).toBeGreaterThan(kurz.score);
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
  it("Durchschnitt < 50 → Grundlagen festigen, nicht bestanden", () => {
    const r = summarizeExam([ev(20), ev(30)]);
    expect(r.average).toBe(25);
    expect(r.passed).toBe(false);
    expect(r.label).toBe("Grundlagen festigen");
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
  it("überspringt leere Karten und filtert nach Fach", () => {
    const db = createDefaultDB();
    db.faecher = [fach("m", "Mathe"), fach("p", "Physik")];
    db.flashcards = [
      card("c1", "m", "  ", "back"), // leere Vorderseite → raus
      card("c2", "m", "front", "   "), // leere Rückseite → raus
      card("c3", "m", "Was ist Ohm?", "U=R·I"), // gültig
      card("c4", "p", "Physik-Frage", "Physik-Antwort"), // anderes Fach → raus
    ];
    const bp = buildExamBlueprint(db, "m", 8);
    expect(bp.questions.length).toBe(1);
    expect(bp.questions[0].prompt).toBe("Erklaere: Was ist Ohm?");
  });
  it("leere DB → keine Fragen, sinnvolle Rückfallwerte statt Crash", () => {
    const bp = buildExamBlueprint(createDefaultDB());
    expect(bp.questions).toEqual([]);
    expect(bp.fachName).toBe("Alle Faecher");
    expect(bp.minutes).toBe(10); // Untergrenze greift trotz 0 Fragen
    expect(bp.focus).toContain("Noch wenig Kartenmaterial");
  });
});
