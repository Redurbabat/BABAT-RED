import { describe, it, expect, beforeEach } from "vitest";
import { merkListe, toggleMerk, istGemerkt, baueQuiz } from "./LernwerkzeugService";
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
  it("erzeugt Fragen mit 4 Optionen und korrektem Index", () => {
    const quiz = baueQuiz(woerter, 5);
    expect(quiz.length).toBe(5);
    for (const f of quiz) {
      expect(f.optionen.length).toBe(4);
      expect(f.optionen[f.richtig]).toBe(f.frageUe);
      expect(new Set(f.optionen).size).toBe(4); // keine Duplikate
    }
  });
  it("liefert nichts bei <4 Wörtern", () => {
    expect(baueQuiz(woerter.slice(0, 3))).toEqual([]);
  });
});
