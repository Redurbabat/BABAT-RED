import { describe, it, expect } from "vitest";
import {
  schaetzeDauerMin,
  formatiereDauer,
  pathMotivation,
} from "./PathZusammenfassung";
import type { PathSchritt } from "./PathService";

function schritt(p: Partial<PathSchritt> & Pick<PathSchritt, "typ">): PathSchritt {
  return {
    icon: "x",
    titel: "",
    grund: "",
    zielTab: "recall",
    prio: 1,
    ...p,
  };
}

describe("schaetzeDauerMin", () => {
  it("leerer Plan → 0 Minuten", () => {
    expect(schaetzeDauerMin([])).toBe(0);
  });

  it("summiert Basis- und Pro-Aufgabe-Minuten und rundet", () => {
    // recall: 1 + 5*0.5 = 3.5 | lexis: 1 + 3*0.5 = 2.5 | fach: 15 = 21
    const plan: PathSchritt[] = [
      schritt({ typ: "recall", anzahl: 5 }),
      schritt({ typ: "lexis", anzahl: 3, zielTab: "lexis", prio: 4 }),
      schritt({ typ: "fach", zielTab: "schule", prio: 3 }),
    ];
    expect(schaetzeDauerMin(plan)).toBe(21);
  });

  it("pruefung mit anzahl und graph ohne anzahl", () => {
    // pruefung: 5 + 10*0.5 = 10 | graph: 8 = 18
    const plan: PathSchritt[] = [
      schritt({ typ: "pruefung", anzahl: 10, zielTab: "pruefungscoach", prio: 0 }),
      schritt({ typ: "graph", zielTab: "lexisgraph", prio: 5 }),
    ];
    expect(schaetzeDauerMin(plan)).toBe(18);
  });

  it("rundet halbe Minuten kaufmaennisch auf", () => {
    // recall: 1 + 3*0.5 = 2.5 → 3
    expect(schaetzeDauerMin([schritt({ typ: "recall", anzahl: 3 })])).toBe(3);
  });
});

describe("formatiereDauer", () => {
  it("null oder negativ → 0 Min", () => {
    expect(formatiereDauer(0)).toBe("0 Min");
    expect(formatiereDauer(-5)).toBe("0 Min");
  });
  it("unter einer Stunde → nur Minuten", () => {
    expect(formatiereDauer(21)).toBe("21 Min");
  });
  it("glatte Stunde ohne Rest", () => {
    expect(formatiereDauer(60)).toBe("1 Std");
  });
  it("Stunde mit Rest-Minuten", () => {
    expect(formatiereDauer(75)).toBe("1 Std 15 Min");
    expect(formatiereDauer(130)).toBe("2 Std 10 Min");
  });
});

describe("pathMotivation", () => {
  it("leerer Plan → alles erledigt", () => {
    expect(pathMotivation([])).toBe("Alles erledigt für heute. 🎉");
  });
  it("nahe Pruefung (prio 0) gewinnt vor Umfang", () => {
    const plan: PathSchritt[] = [
      schritt({ typ: "pruefung", zielTab: "pruefungscoach", prio: 0 }),
      schritt({ typ: "recall" }),
      schritt({ typ: "lexis", zielTab: "lexis", prio: 4 }),
      schritt({ typ: "graph", zielTab: "lexisgraph", prio: 5 }),
    ];
    expect(pathMotivation(plan)).toBe("Eine Prüfung steht nah — heute zählt jeder Schritt. 💪");
  });
  it("voller Plan ab 4 Schritten (ohne dringende Pruefung)", () => {
    const plan: PathSchritt[] = [
      schritt({ typ: "recall" }),
      schritt({ typ: "fach", zielTab: "schule", prio: 3 }),
      schritt({ typ: "lexis", zielTab: "lexis", prio: 4 }),
      schritt({ typ: "graph", zielTab: "lexisgraph", prio: 5 }),
    ];
    expect(pathMotivation(plan)).toBe("Voller Plan — ein Schritt nach dem anderen, du schaffst das. 🚀");
  });
  it("genau ein Schritt → kurze Session", () => {
    expect(pathMotivation([schritt({ typ: "recall" })])).toBe(
      "Nur eine Sache heute — schnell erledigt. ✨",
    );
  });
  it("zwei bis drei Schritte → ueberschaubarer Plan", () => {
    const plan: PathSchritt[] = [
      schritt({ typ: "recall" }),
      schritt({ typ: "lexis", zielTab: "lexis", prio: 4 }),
    ];
    expect(pathMotivation(plan)).toBe(
      "Ein überschaubarer Plan — leg los, solange der Kopf frisch ist. 🌱",
    );
  });
});
