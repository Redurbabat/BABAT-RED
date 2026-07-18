import { describe, it, expect } from "vitest";
import type { Flashcard } from "../../../../database/schema";
import { mischeSchwierigkeit } from "./QueueMixService";

/* Unit-Tests fuer den Schwierigkeits-Mix der Recall-Queue (500er #83).
 * Getestet werden die INVARIANTEN: echte Permutation (gleiche Menge,
 * keine Dopplung, kein Verlust), Determinismus bei gleichem Seed und
 * das Verhalten bei sehr kurzen Listen. Der FSRS-Kern selbst wird nicht
 * beruehrt und daher hier auch nicht getestet. */

function karte(id: string, extra: Partial<Flashcard> = {}): Flashcard {
  return { id, fachId: "f1", front: id, back: id, ...extra };
}

/* Bewusst gemischte Zustaende, damit schwach-/zufalls-Sicht real umsortieren:
 * FSRS-geuebt (stark/schwach), SM-2-geuebt und ungeuebte neue Karten. */
const KARTEN: Flashcard[] = [
  karte("k1", { fsrsS: 30, fsrsWdh: 5 }),
  karte("k2", { srsWdh: 2, srsIntervall: 4 }),
  karte("k3"),
  karte("k4", { fsrsS: 2, fsrsWdh: 3 }),
  karte("k5", { fsrsS: 12, fsrsWdh: 1 }),
  karte("k6"),
  karte("k7", { srsWdh: 1, srsIntervall: 1 }),
  karte("k8", { fsrsS: 50, fsrsWdh: 9 }),
  karte("k9", { fsrsS: 6, fsrsWdh: 2 }),
  karte("k10"),
  karte("k11", { fsrsS: 20, fsrsWdh: 4 }),
  karte("k12", { srsWdh: 3, srsIntervall: 9 }),
];

const ids = (liste: Flashcard[]): string[] => liste.map((k) => k.id);
const sortiert = (liste: Flashcard[]): string[] => ids(liste).sort();

describe("mischeSchwierigkeit — Permutations-Invarianten", () => {
  it("behaelt Laenge und exakt dieselbe Menge an Karten (kein Verlust)", () => {
    const erg = mischeSchwierigkeit(KARTEN, 7);
    expect(erg).toHaveLength(KARTEN.length);
    expect(sortiert(erg)).toEqual(sortiert(KARTEN));
  });

  it("enthaelt keine Dopplungen", () => {
    const erg = mischeSchwierigkeit(KARTEN, 7);
    expect(new Set(ids(erg)).size).toBe(erg.length);
  });

  it("startet immer mit der ersten faelligen Karte (Muster beginnt mit f)", () => {
    const erg = mischeSchwierigkeit(KARTEN, 7);
    expect(erg[0].id).toBe(KARTEN[0].id);
  });

  it("liefert ein neues Array, nicht die Original-Referenz", () => {
    const erg = mischeSchwierigkeit(KARTEN, 7);
    expect(erg).not.toBe(KARTEN);
  });

  it("veraendert die Eingabe-Liste nicht", () => {
    const kopie = [...KARTEN];
    mischeSchwierigkeit(KARTEN, 7);
    expect(ids(KARTEN)).toEqual(ids(kopie));
  });
});

describe("mischeSchwierigkeit — Determinismus", () => {
  it("gleicher Seed ergibt exakt dieselbe Reihenfolge", () => {
    const a = mischeSchwierigkeit(KARTEN, 42);
    const b = mischeSchwierigkeit(KARTEN, 42);
    expect(ids(a)).toEqual(ids(b));
  });

  it("anderer Seed bleibt eine gueltige Permutation derselben Menge", () => {
    const a = mischeSchwierigkeit(KARTEN, 1);
    const b = mischeSchwierigkeit(KARTEN, 999);
    expect(sortiert(a)).toEqual(sortiert(KARTEN));
    expect(sortiert(b)).toEqual(sortiert(KARTEN));
  });
});

describe("mischeSchwierigkeit — kurze Listen unveraendert", () => {
  it("leere Liste bleibt leer (neue Kopie)", () => {
    const leer: Flashcard[] = [];
    const erg = mischeSchwierigkeit(leer, 3);
    expect(erg).toEqual([]);
    expect(erg).not.toBe(leer);
  });

  it("eine Karte wird unveraendert als Kopie zurueckgegeben", () => {
    const eine = [karte("solo")];
    const erg = mischeSchwierigkeit(eine, 3);
    expect(ids(erg)).toEqual(["solo"]);
    expect(erg).not.toBe(eine);
  });

  it("zwei Karten bleiben in Original-Reihenfolge (kein sinnvoller Mix)", () => {
    const zwei = [karte("a"), karte("b")];
    const erg = mischeSchwierigkeit(zwei, 3);
    expect(ids(erg)).toEqual(["a", "b"]);
  });

  it("drei Karten werden bereits gemischt und bleiben vollstaendig", () => {
    const drei = [karte("a"), karte("b"), karte("c")];
    const erg = mischeSchwierigkeit(drei, 5);
    expect(erg).toHaveLength(3);
    expect(sortiert(erg)).toEqual(["a", "b", "c"]);
  });
});

describe("mischeSchwierigkeit — nur neue (ungeuebte) Karten", () => {
  it("bleibt eine gueltige Permutation, wenn keine Karte 'schwach' ist", () => {
    // Keine Karte ist geuebt → schwach-Sicht hat keinen Vorrang, darf aber
    // weder Karten verlieren noch doppeln.
    const neu = [karte("a"), karte("b"), karte("c"), karte("d")];
    const erg = mischeSchwierigkeit(neu, 5);
    expect(erg).toHaveLength(4);
    expect(sortiert(erg)).toEqual(["a", "b", "c", "d"]);
    expect(new Set(ids(erg)).size).toBe(4);
    expect(erg[0].id).toBe("a"); // Muster startet mit 'f' → erste faellige Karte
  });
});
