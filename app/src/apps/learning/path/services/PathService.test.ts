import { describe, it, expect } from "vitest";
import { baueTagesplan, pathStatus, type PathSchritt } from "./PathService";
import { createDefaultDB, type Flashcard } from "../../../../database/schema";

function card(id: string): Flashcard {
  return { id, fachId: "m", front: "F" + id, back: "B" + id }; // ohne fsrsFaellig → heute fällig
}

describe("pathStatus", () => {
  it("summiert Schritte und Anzahl", () => {
    const plan: PathSchritt[] = [
      { typ: "recall", icon: "🧠", titel: "", grund: "", zielTab: "recall", anzahl: 5, prio: 1 },
      { typ: "lexis", icon: "📖", titel: "", grund: "", zielTab: "lexis", anzahl: 3, prio: 4 },
      { typ: "fach", icon: "🎯", titel: "", grund: "", zielTab: "schule", prio: 3 }, // ohne anzahl
    ];
    expect(pathStatus(plan)).toEqual({ schritte: 3, faelligGesamt: 8 });
  });
  it("leerer Plan → 0/0", () => {
    expect(pathStatus([])).toEqual({ schritte: 0, faelligGesamt: 0 });
  });
});

describe("baueTagesplan", () => {
  it("fällige Karten erzeugen einen Recall-Schritt mit korrekter Anzahl", () => {
    const db = createDefaultDB();
    db.flashcards = [card("1"), card("2"), card("3")];
    const plan = baueTagesplan(db, "2026-07-18");
    const recall = plan.find((s) => s.typ === "recall");
    expect(recall).toBeDefined();
    expect(recall!.anzahl).toBe(3);
    expect(recall!.zielTab).toBe("recall");
  });
  it("Schritte sind nach Priorität aufsteigend sortiert", () => {
    const db = createDefaultDB();
    db.flashcards = [card("1"), card("2")];
    const plan = baueTagesplan(db, "2026-07-18");
    for (let i = 1; i < plan.length; i++) expect(plan[i].prio).toBeGreaterThanOrEqual(plan[i - 1].prio);
  });
});
