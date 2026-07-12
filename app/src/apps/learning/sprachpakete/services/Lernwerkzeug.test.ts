import { describe, it, expect, beforeEach } from "vitest";
import { merkListe, toggleMerk, istGemerkt, baueQuiz, wortDesTages, sortiere, cefrVerteilung, bestWert, setzeBestWert } from "./LernwerkzeugService";
import type { PaketWort } from "./SprachpaketeService";

const woerter: PaketWort[] = [
  { w: "su", ue: ["Wasser"] }, { w: "ekmek", ue: ["Brot"] }, { w: "okul", ue: ["Schule"] },
  { w: "kitap", ue: ["Buch"] }, { w: "ev", ue: ["Haus"] }, { w: "yol", ue: ["Weg"] },
];

describe("Merkliste", () => {
  beforeEach(() => localStorage.clear());
  it("togglet an und aus, pro Sprache getrennt", () => {
    expect(merkListe("tr")).toEqual([]);
    toggleMerk("tr", "su");
    expect(istGemerkt("tr", "su")).toBe(true);
    expect(istGemerkt("fr", "su")).toBe(false); // andere Sprache unberührt
    toggleMerk("tr", "su");
    expect(istGemerkt("tr", "su")).toBe(false);
  });
});

describe("baueQuiz", () => {
  it("fremdZuDe: 4 Optionen, richtige = dt. Bedeutung, Fremdwort als sprich", () => {
    const quiz = baueQuiz(woerter, 5, "fremdZuDe");
    expect(quiz.length).toBe(5);
    for (const f of quiz) {
      expect(f.optionen.length).toBe(4);
      expect(new Set(f.optionen).size).toBe(4);
      expect(f.optionen[f.richtig]).toBeTruthy();
      expect(f.sprich).toBe(f.prompt); // Fremdwort
    }
  });
  it("deZuFremd: prompt = dt. Bedeutung, Optionen = Fremdwörter", () => {
    const quiz = baueQuiz(woerter, 4, "deZuFremd");
    const fremd = new Set(woerter.map((w) => w.w));
    for (const f of quiz) {
      expect(f.sprich).toBeUndefined();
      expect(fremd.has(f.optionen[f.richtig])).toBe(true);
    }
  });
  it("liefert nichts bei <4 Wörtern", () => {
    expect(baueQuiz(woerter.slice(0, 3))).toEqual([]);
  });
});

describe("wortDesTages", () => {
  it("ist deterministisch pro Tag, rotiert über Tage", () => {
    const t1 = new Date(2026, 0, 1), t2 = new Date(2026, 0, 2);
    expect(wortDesTages(woerter, t1)).toBe(wortDesTages(woerter, t1));
    expect(wortDesTages(woerter, t1)).not.toBe(wortDesTages(woerter, t2));
  });
  it("leere Liste → null", () => { expect(wortDesTages([])).toBeNull(); });
});

describe("Quiz-Bestwert", () => {
  beforeEach(() => localStorage.clear());
  it("speichert nur höhere Werte, je Sprache getrennt", () => {
    expect(bestWert("tr")).toBe(0);
    setzeBestWert("tr", 5);
    expect(bestWert("tr")).toBe(5);
    setzeBestWert("tr", 3); // niedriger → bleibt 5
    expect(bestWert("tr")).toBe(5);
    setzeBestWert("tr", 8);
    expect(bestWert("tr")).toBe(8);
    expect(bestWert("fr")).toBe(0);
  });
});

describe("cefrVerteilung", () => {
  it("zählt je Stufe, Unbekanntes als ?", () => {
    const v = cefrVerteilung([
      { w: "a", ue: ["a"], cefr: "A1" }, { w: "b", ue: ["b"], cefr: "A1" },
      { w: "c", ue: ["c"], cefr: "B2" }, { w: "d", ue: ["d"] },
    ]);
    expect(v.A1).toBe(2); expect(v.B2).toBe(1); expect(v["?"]).toBe(1); expect(v.C1).toBe(0);
  });
});

describe("sortiere", () => {
  const mix: typeof woerter = [
    { w: "zebra", ue: ["Zebra"], cefr: "C1" }, { w: "apfel", ue: ["Apfel"], cefr: "A1" },
    { w: "mango", ue: ["Mango"], cefr: "B1" },
  ];
  it("alphabetisch", () => { expect(sortiere(mix, "alpha").map((w) => w.w)).toEqual(["apfel", "mango", "zebra"]); });
  it("nach CEFR", () => { expect(sortiere(mix, "cefr").map((w) => w.cefr)).toEqual(["A1", "B1", "C1"]); });
});
