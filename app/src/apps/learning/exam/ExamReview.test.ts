import { describe, it, expect } from "vitest";
import {
  schwaechsteFragen,
  skillVerteilung,
  haeufigeLuecken,
  wiederholungsBlueprint,
} from "./ExamReview";
import type { ExamBlueprint, ExamEvaluation, ExamQuestion } from "./ExamService";

function frage(id: string, skill: string): ExamQuestion {
  return { id, source: "card", fachId: "m", prompt: "P " + id, expected: "E " + id, skill, origin: "O " + id };
}
function ev(score: number, missing: string[] = []): ExamEvaluation {
  return { score, label: "", feedback: "", missingTerms: missing, matchedTerms: [] };
}

const Q = [frage("q1", "Recall"), frage("q2", "Recall"), frage("q3", "Verstehen")];

describe("schwaechsteFragen", () => {
  it("buendelt nur bewertete Fragen unter der Schwelle, schwaechste zuerst", () => {
    const evs = { q1: ev(40, ["ohm"]), q2: ev(90), q3: ev(20, ["strom"]) };
    const r = schwaechsteFragen(Q, evs);
    expect(r.length).toBe(2);
    expect(r[0].frage.id).toBe("q3");
    expect(r[0].score).toBe(20);
    expect(r[0].fehlBegriffe).toEqual(["strom"]);
    expect(r[1].frage.id).toBe("q1");
  });
  it("unbewertete Fragen gelten nicht als schwach", () => {
    const r = schwaechsteFragen(Q, { q1: ev(10) });
    expect(r.map((x) => x.frage.id)).toEqual(["q1"]);
  });
  it("respektiert das Maximum", () => {
    const evs = { q1: ev(40), q2: ev(30), q3: ev(20) };
    expect(schwaechsteFragen(Q, evs, 70, 2).length).toBe(2);
  });
  it("hält bei Punktgleichstand die Eingabereihenfolge (stabile Sortierung)", () => {
    const evs = { q1: ev(30), q2: ev(30), q3: ev(90) };
    const r = schwaechsteFragen(Q, evs);
    expect(r.map((x) => x.frage.id)).toEqual(["q1", "q2"]);
  });
});

describe("skillVerteilung", () => {
  it("mittelt je Skill und sortiert schwaechsten Skill zuerst", () => {
    const evs = { q1: ev(40), q2: ev(90), q3: ev(20) };
    const r = skillVerteilung(Q, evs);
    expect(r.length).toBe(2);
    expect(r[0]).toEqual({ skill: "Verstehen", anzahl: 1, bewertet: 1, schnitt: 20 });
    expect(r[1]).toEqual({ skill: "Recall", anzahl: 2, bewertet: 2, schnitt: 65 });
  });
  it("zaehlt unbewertete Fragen bei anzahl, aber nicht beim Schnitt", () => {
    const r = skillVerteilung(Q, { q1: ev(40) });
    const recall = r.find((x) => x.skill === "Recall")!;
    expect(recall.anzahl).toBe(2);
    expect(recall.bewertet).toBe(1);
    expect(recall.schnitt).toBe(40);
    const verstehen = r.find((x) => x.skill === "Verstehen")!;
    expect(verstehen.schnitt).toBe(0);
  });
});

describe("haeufigeLuecken", () => {
  it("zaehlt fehlende Begriffe, haeufigster zuerst, dann alphabetisch", () => {
    const evs = [ev(0, ["a", "b"]), ev(0, ["a", "c"]), ev(0, ["a"])];
    const r = haeufigeLuecken(evs);
    expect(r[0]).toEqual({ term: "a", anzahl: 3 });
    expect(r.map((x) => x.term)).toEqual(["a", "b", "c"]);
  });
  it("leer bei keinen Luecken", () => {
    expect(haeufigeLuecken([ev(100)])).toEqual([]);
  });
  it("respektiert das Maximum und sortiert bei Gleichstand alphabetisch", () => {
    const r = haeufigeLuecken([ev(0, ["c", "a", "b", "f", "e", "d", "h", "g"])], 3);
    expect(r.length).toBe(3);
    expect(r.map((x) => x.term)).toEqual(["a", "b", "c"]);
  });
});

describe("wiederholungsBlueprint", () => {
  const basis: ExamBlueprint = {
    fachId: "m",
    fachName: "Mathe",
    title: "Mock Exam: Mathe",
    questions: Q,
    minutes: 12,
    focus: ["Active Recall"],
  };
  it("enthaelt nur schwache Fragen mit neuem Titel und neuer Zeit", () => {
    const evs = { q1: ev(40), q2: ev(90), q3: ev(20) };
    const wdh = wiederholungsBlueprint(basis, evs);
    expect(wdh.title).toBe("Wiederholung: Mathe");
    expect(wdh.questions.map((q) => q.id)).toEqual(["q3", "q1"]);
    expect(wdh.minutes).toBe(8);
    expect(wdh.focus).toEqual(["Gezielte Wiederholung", "2 schwache Fragen"]);
    expect(wdh.fachId).toBe("m");
  });
  it("Mindestzeit 5 Minuten auch bei einer Frage", () => {
    const wdh = wiederholungsBlueprint(basis, { q3: ev(20) });
    expect(wdh.questions.length).toBe(1);
    expect(wdh.minutes).toBe(5);
  });
});
