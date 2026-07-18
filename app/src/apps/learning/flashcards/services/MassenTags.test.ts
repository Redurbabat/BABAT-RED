import { describe, it, expect, beforeEach } from "vitest";
import { createDefaultDB, type DB, type Flashcard } from "../../../../database/schema";
import { addFlashcard } from "./FlashcardsService";
import {
  normalisiereTag,
  tagHinzufuegen,
  tagEntfernen,
  tagUmbenennen,
  planeMassenTag,
  planeTagUmbenennen,
  wendeTagAenderungenAn,
} from "./MassenTags";

/* Deterministische Unit-Tests der reinen Massen-Tag-Transforms + des
 * Applier-Mutators. Werte 1:1 aus der Normalisierung (trim + lowercase +
 * dedupliziert) abgeleitet. localStorage kommt aus happy-dom. */

let seq = 0;
function karte(p: Partial<Flashcard> = {}): Flashcard {
  return { id: "k" + seq++, fachId: "m", front: "F", back: "B", ...p };
}

beforeEach(() => {
  localStorage.clear();
});

describe("normalisiereTag", () => {
  it("trimmt und schreibt klein", () => {
    expect(normalisiereTag("  NIN ")).toBe("nin");
    expect(normalisiereTag("Grundlagen")).toBe("grundlagen");
    expect(normalisiereTag("   ")).toBe("");
  });
});

describe("tagHinzufuegen", () => {
  it("hängt einen neuen Tag an", () => {
    expect(tagHinzufuegen(["a"], "b")).toEqual(["a", "b"]);
  });
  it("lässt die Liste unverändert, wenn der Tag (normalisiert) schon da ist", () => {
    expect(tagHinzufuegen(["a"], "A")).toEqual(["a"]);
  });
  it("ignoriert leere Tags", () => {
    expect(tagHinzufuegen(["a"], "  ")).toEqual(["a"]);
  });
  it("normalisiert und dedupliziert die Basis mit", () => {
    expect(tagHinzufuegen(["a", "a", "B"], "c")).toEqual(["a", "b", "c"]);
  });
  it("fügt auch zu einer leeren Liste hinzu", () => {
    expect(tagHinzufuegen([], " Neu ")).toEqual(["neu"]);
  });
});

describe("tagEntfernen", () => {
  it("entfernt den Tag normalisiert", () => {
    expect(tagEntfernen(["a", "b"], "A")).toEqual(["b"]);
  });
  it("lässt die Liste unverändert, wenn der Tag fehlt", () => {
    expect(tagEntfernen(["a"], "x")).toEqual(["a"]);
  });
  it("ignoriert leere Tags", () => {
    expect(tagEntfernen(["a"], "")).toEqual(["a"]);
  });
});

describe("tagUmbenennen", () => {
  it("ersetzt alt durch neu an gleicher Stelle", () => {
    expect(tagUmbenennen(["a", "b"], "a", "c")).toEqual(["c", "b"]);
  });
  it("dedupliziert bei Kollision mit einem vorhandenen Tag", () => {
    expect(tagUmbenennen(["a", "b"], "a", "b")).toEqual(["b"]);
  });
  it("lässt unverändert, wenn alt nicht vorhanden ist", () => {
    expect(tagUmbenennen(["a", "b"], "x", "c")).toEqual(["a", "b"]);
  });
  it("entfernt alt, wenn neu leer ist", () => {
    expect(tagUmbenennen(["a", "b"], "a", "")).toEqual(["b"]);
  });
  it("vergleicht alt normalisiert", () => {
    expect(tagUmbenennen(["A", "b"], "a", "C")).toEqual(["c", "b"]);
  });
});

describe("planeMassenTag (hinzufügen)", () => {
  it("liefert nur die tatsächlich geänderten Karten", () => {
    const k1 = karte({ tags: ["nin"] });
    const k2 = karte({ tags: [] });
    const k3 = karte({ tags: ["nin", "sicher"] });
    const k4 = karte({}); // tags undefined
    const plan = planeMassenTag([k1, k2, k3, k4], "hinzufuegen", "nin");
    expect(plan).toEqual([
      { id: k2.id, tags: ["nin"] },
      { id: k4.id, tags: ["nin"] },
    ]);
  });
  it("ist leer bei leerem Tag", () => {
    expect(planeMassenTag([karte({ tags: [] })], "hinzufuegen", "  ")).toEqual([]);
  });
});

describe("planeMassenTag (entfernen)", () => {
  it("entfernt den Tag nur bei Karten, die ihn tragen", () => {
    const k1 = karte({ tags: ["nin"] });
    const k2 = karte({ tags: [] });
    const k3 = karte({ tags: ["nin", "sicher"] });
    const plan = planeMassenTag([k1, k2, k3], "entfernen", "nin");
    expect(plan).toEqual([
      { id: k1.id, tags: [] },
      { id: k3.id, tags: ["sicher"] },
    ]);
  });
});

describe("planeTagUmbenennen", () => {
  it("benennt den Tag über die betroffenen Karten um", () => {
    const k1 = karte({ tags: ["nin"] });
    const k3 = karte({ tags: ["nin", "sicher"] });
    const k2 = karte({ tags: [] });
    const plan = planeTagUmbenennen([k1, k3, k2], "nin", "grundlagen");
    expect(plan).toEqual([
      { id: k1.id, tags: ["grundlagen"] },
      { id: k3.id, tags: ["grundlagen", "sicher"] },
    ]);
  });
  it("ist leer, wenn kein Kartensatz den Tag trägt", () => {
    expect(planeTagUmbenennen([karte({ tags: ["a"] })], "xx", "y")).toEqual([]);
  });
});

describe("wendeTagAenderungenAn", () => {
  function frischeDB(): DB {
    return createDefaultDB();
  }

  it("schreibt die geplanten Tags in die passenden Karten", () => {
    const db = frischeDB();
    addFlashcard("F1", "B1", "", ["nin"])(db);
    addFlashcard("F2", "B2")(db);
    const [k1, k2] = db.flashcards;
    const plan = planeMassenTag(db.flashcards, "hinzufuegen", "grundlagen");
    wendeTagAenderungenAn(plan)(db);
    expect(db.flashcards.find((c) => c.id === k1.id)!.tags).toEqual(["nin", "grundlagen"]);
    expect(db.flashcards.find((c) => c.id === k2.id)!.tags).toEqual(["grundlagen"]);
  });

  it("tut nichts bei leerem Plan", () => {
    const db = frischeDB();
    addFlashcard("F1", "B1", "", ["nin"])(db);
    wendeTagAenderungenAn([])(db);
    expect(db.flashcards[0].tags).toEqual(["nin"]);
  });

  it("ignoriert Änderungen für unbekannte IDs", () => {
    const db = frischeDB();
    addFlashcard("F1", "B1", "", ["nin"])(db);
    wendeTagAenderungenAn([{ id: "gibt-es-nicht", tags: ["x"] }])(db);
    expect(db.flashcards[0].tags).toEqual(["nin"]);
  });
});
