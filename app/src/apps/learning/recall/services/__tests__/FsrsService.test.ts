import { describe, expect, it } from "vitest";
import { State } from "ts-fsrs";
import type { Flashcard } from "../../../../../database/schema";
import { fsrsBewerte, recallWahrscheinlichkeit, zuFsrsKarte } from "../FsrsService";
import { iso } from "../../../../../utils/date";

const HEUTE = new Date("2026-07-10T12:00:00");
const tagPlus = (t: number) => { const d = new Date(HEUTE); d.setDate(d.getDate() + t); return iso(d); };

function karte(teil: Partial<Flashcard>, i = 0): Flashcard {
  return { id: `k${i}`, fachId: "f1", front: `F${i}`, back: `B${i}`, ...teil };
}

describe("zuFsrsKarte — Migration Eigenbau-FSRS → ts-fsrs (verlustfrei)", () => {
  // DEPENDENCIES-AUFTRAG: 10 Beispielkarten vorher/nachher — fsrsS/fsrsD SIND
  // stability/difficulty, nichts geht verloren.
  const beispiele: Flashcard[] = [
    karte({}, 0), // nie geübt
    karte({ fsrsS: 0.4, fsrsD: 7.5, fsrsFaellig: tagPlus(0), fsrsWdh: 1 }, 1),
    karte({ fsrsS: 3.13, fsrsD: 5.2, fsrsFaellig: tagPlus(3), fsrsWdh: 1 }, 2),
    karte({ fsrsS: 15.5, fsrsD: 4.1, fsrsFaellig: tagPlus(10), fsrsWdh: 2 }, 3),
    karte({ fsrsS: 45, fsrsD: 2.4, fsrsFaellig: tagPlus(-5), fsrsWdh: 5 }, 4), // überfällig
    karte({ fsrsS: 120, fsrsD: 1.0, fsrsFaellig: tagPlus(60), fsrsWdh: 9 }, 5),
    karte({ fsrsS: 0.1, fsrsD: 10, fsrsFaellig: tagPlus(0), fsrsWdh: 3 }, 6),  // Extremwerte
    karte({ fsrsS: 365, fsrsD: 6.6, fsrsFaellig: tagPlus(200), fsrsWdh: 12 }, 7),
    karte({ fsrsS: 7.77, fsrsD: 5.0, fsrsFaellig: tagPlus(1), fsrsWdh: 2 }, 8),
    karte({ fsrsS: 21, fsrsD: 3.3, fsrsFaellig: tagPlus(-1), fsrsWdh: 4 }, 9),
  ];

  it("überträgt S/D/reps exakt und markiert geübte Karten als Review", () => {
    for (const k of beispiele) {
      const f = zuFsrsKarte(k, HEUTE);
      if (k.fsrsWdh) {
        expect(f.stability).toBeCloseTo(Math.max(0.1, k.fsrsS as number), 6);
        expect(f.difficulty).toBeCloseTo(Math.min(10, Math.max(1, k.fsrsD ?? 5)), 6);
        expect(f.reps).toBe(k.fsrsWdh);
        expect(f.state).toBe(State.Review);
        expect(iso(f.due)).toBe(k.fsrsFaellig);
      } else {
        expect(f.state).toBe(State.New);
      }
    }
  });
});

describe("fsrsBewerte über ts-fsrs", () => {
  it("Gut auf einer Bestandskarte: Stabilität wächst, Fälligkeit in der Zukunft, Wdh+1", () => {
    const k = karte({ fsrsS: 10, fsrsD: 5, fsrsFaellig: tagPlus(0), fsrsWdh: 3 });
    const patch = fsrsBewerte(k, 2, HEUTE);
    expect(patch.fsrsS as number).toBeGreaterThan(10);
    expect(patch.fsrsFaellig as string > iso(HEUTE)).toBe(true);
    expect(patch.fsrsWdh).toBe(4);
    expect(patch.fsrsD).toBeGreaterThanOrEqual(1);
    expect(patch.fsrsD).toBeLessThanOrEqual(10);
  });

  it("Nochmal (0): Karte bleibt in der Heute-Queue, Stabilität fällt", () => {
    const k = karte({ fsrsS: 20, fsrsD: 5, fsrsFaellig: tagPlus(0), fsrsWdh: 4 });
    const patch = fsrsBewerte(k, 0, HEUTE);
    expect(patch.fsrsFaellig).toBe(iso(HEUTE));
    expect(patch.fsrsS as number).toBeLessThan(20);
  });

  it("Einfach plant weiter hinaus als Schwer (Erst-Review)", () => {
    const schwer = fsrsBewerte(karte({}), 1, HEUTE);
    const einfach = fsrsBewerte(karte({}), 3, HEUTE);
    expect(einfach.fsrsFaellig as string >= (schwer.fsrsFaellig as string)).toBe(true);
    expect(einfach.fsrsS as number).toBeGreaterThan(schwer.fsrsS as number);
  });

  it("recallWahrscheinlichkeit: frisch bewertete Karte ≈ hohe Wahrscheinlichkeit", () => {
    const k = karte({});
    const patch = fsrsBewerte(k, 2, HEUTE);
    const p = recallWahrscheinlichkeit({ ...k, ...patch }, HEUTE);
    expect(p).toBeGreaterThan(0.85);
    expect(p).toBeLessThanOrEqual(1);
  });
});

describe("Same-Day-Re-Rating (Regression W34)", () => {
  it("Gut/Einfach zweimal am selben Tag wirft nicht (kein negatives delta_t)", () => {
    // Neue Karte am HEUTE einmal mit Gut bewerten …
    let k: Flashcard = karte({ fsrsS: undefined, fsrsD: undefined, fsrsFaellig: undefined, fsrsWdh: 0 });
    const p1 = fsrsBewerte(k, 2, HEUTE); // Gut
    k = { ...k, ...p1 };
    expect(k.fsrsFaellig).toBeTruthy();
    // … und am selben Tag erneut bewerten — früher: FSRSValidationError.
    expect(() => fsrsBewerte(k, 2, HEUTE)).not.toThrow();
    expect(() => fsrsBewerte(k, 3, HEUTE)).not.toThrow(); // Einfach
    const patch = fsrsBewerte(k, 2, HEUTE);
    expect(patch.fsrsWdh).toBe((k.fsrsWdh ?? 0) + 1);
  });
  it("zuFsrsKarte hält last_review nie in der Zukunft", () => {
    const k = karte({ fsrsS: 1, fsrsD: 5, fsrsFaellig: tagPlus(30), fsrsWdh: 3 });
    const c = zuFsrsKarte(k, HEUTE);
    expect(c.last_review!.getTime()).toBeLessThanOrEqual(HEUTE.getTime());
  });
});
