import { describe, it, expect } from "vitest";
import { wiederholungen, leechKarten, tagAbdeckung, deckKennzahlen } from "./DeckAnalyse";
import type { Flashcard } from "../../../../database/schema";

let seq = 0;
function karte(p: Partial<Flashcard> = {}): Flashcard {
  return { id: "k" + seq++, fachId: "m", front: "F", back: "B", ...p };
}

describe("wiederholungen", () => {
  it("nimmt das Maximum aus FSRS und SM-2", () => {
    expect(wiederholungen(karte({ fsrsWdh: 3, srsWdh: 5 }))).toBe(5);
    expect(wiederholungen(karte({}))).toBe(0);
  });
});

describe("leechKarten", () => {
  it("findet oft geübte, aber instabile Karten (dringlichste zuerst)", () => {
    const leechA = karte({ fsrsWdh: 6, fsrsS: 5 });   // Leech (5 < 7)
    const leechB = karte({ fsrsWdh: 8, fsrsS: 2 });   // Leech (2 < 7), dringlicher
    const gefestigt = karte({ fsrsWdh: 6, fsrsS: 50 }); // stabil → kein Leech
    const wenig = karte({ fsrsWdh: 2, fsrsS: 3 });      // zu selten geübt
    const neu = karte({});                              // nie geübt
    const r = leechKarten([leechA, gefestigt, wenig, leechB, neu]);
    expect(r.map((x) => x.karte.id)).toEqual([leechB.id, leechA.id]);
    expect(r[0].stabilitaet).toBe(2);
  });
  it("berücksichtigt auch SM-2-Karten", () => {
    const k = karte({ srsWdh: 5, srsIntervall: 4 }); // wdh 5, Intervall 4 < 7
    expect(leechKarten([k]).length).toBe(1);
  });
  it("liefert für ein leeres Deck eine leere Liste", () => {
    expect(leechKarten([])).toEqual([]);
  });
  it("respektiert die Grenzen exakt (Stabilität === maxStabilitaet raus, wdh === minWdh rein)", () => {
    expect(leechKarten([karte({ fsrsWdh: 5, fsrsS: 7 })])).toHaveLength(0); // s == 7, nicht < 7
    expect(leechKarten([karte({ fsrsWdh: 4, fsrsS: 6 })])).toHaveLength(1); // wdh == 4, s < 7
    expect(leechKarten([karte({ fsrsWdh: 4, fsrsS: 0 })])).toHaveLength(0); // s == 0 ist kein Leech
  });
  it("übernimmt eigene Schwellen (minWdh/maxStabilitaet)", () => {
    const k = karte({ fsrsWdh: 3, fsrsS: 12 }); // Standard: raus (wdh<4, s>7)
    expect(leechKarten([k])).toHaveLength(0);
    expect(leechKarten([k], 2, 20)).toHaveLength(1); // gelockerte Schwellen → Leech
  });
  it("hält bei gleicher Stabilität die Eingabe-Reihenfolge (stabile Sortierung)", () => {
    const a = karte({ fsrsWdh: 5, fsrsS: 3 });
    const b = karte({ fsrsWdh: 6, fsrsS: 3 });
    expect(leechKarten([a, b]).map((x) => x.karte.id)).toEqual([a.id, b.id]);
  });
});

describe("tagAbdeckung", () => {
  it("zählt je Tag absteigend und Karten ohne Tag", () => {
    const r = tagAbdeckung([
      karte({ tags: ["nin", "sicherheit"] }),
      karte({ tags: ["nin"] }),
      karte({ tags: [] }),
      karte({}),
    ]);
    expect(r.tags[0]).toEqual({ tag: "nin", anzahl: 2 });
    expect(r.tags.find((t) => t.tag === "sicherheit")!.anzahl).toBe(1);
    expect(r.ohneTag).toBe(2);
  });
  it("sortiert bei gleicher Anzahl alphabetisch (Tie-Break)", () => {
    const r = tagAbdeckung([karte({ tags: ["zeta"] }), karte({ tags: ["alpha"] })]);
    expect(r.tags.map((t) => t.tag)).toEqual(["alpha", "zeta"]);
  });
  it("liefert für ein leeres Deck leere Tags und 0 ohne Tag", () => {
    expect(tagAbdeckung([])).toEqual({ tags: [], ohneTag: 0 });
  });
});

describe("deckKennzahlen", () => {
  it("aggregiert Gesamt/Tags/Fach/Leeches", () => {
    const k = deckKennzahlen([
      karte({ tags: ["a"], fachId: "m" }),
      karte({ tags: [], fachId: "" }),
      karte({ fsrsWdh: 6, fsrsS: 3, tags: ["b"] }), // Leech
    ]);
    expect(k.gesamt).toBe(3);
    expect(k.mitTags).toBe(2);
    expect(k.ohneTags).toBe(1);
    expect(k.ohneFach).toBe(1);
    expect(k.leeches).toBe(1);
  });
  it("liefert für ein leeres Deck durchgängig Nullwerte", () => {
    expect(deckKennzahlen([])).toEqual({ gesamt: 0, mitTags: 0, ohneTags: 0, ohneFach: 0, leeches: 0 });
  });
});
