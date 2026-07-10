import { describe, expect, it } from "vitest";
import type { Flashcard } from "../../../../database/schema";
import { sm2 } from "../services/LernenService";

/* Die EINE SM-2-Engine (Lernen + LEXIS) — erste Unit-Absicherung (Scout S-207). */

const frisch = {} as unknown as Flashcard;
const T = new Date(2026, 0, 15); // fixer lokaler Stichtag

describe("sm2", () => {
  it("Bewertung 0 (Nochmal) setzt zurück: heute wieder fällig", () => {
    const r = sm2({ srsWdh: 5, srsIntervall: 30, srsEf: 2.5 } as unknown as Flashcard, 0, T);
    expect(r.srsWdh).toBe(0);
    expect(r.srsIntervall).toBe(0);
    expect(r.srsFaellig).toBe("2026-01-15");
  });

  it("erste richtige Antwort → 1 Tag Intervall", () => {
    const r = sm2(frisch, 2, T);
    expect(r.srsWdh).toBe(1);
    expect(r.srsIntervall).toBe(1);
    expect(r.srsFaellig).toBe("2026-01-16");
  });

  it("zweite richtige Antwort → 3 Tage (Gut) bzw. 4 Tage (Einfach)", () => {
    const nach1 = { ...frisch, ...sm2(frisch, 2, T) } as Flashcard;
    expect(sm2(nach1, 2, T).srsIntervall).toBe(3);
    expect(sm2(nach1, 3, T).srsIntervall).toBe(4);
  });

  it("Intervalle wachsen danach mit dem EF-Faktor und sind auf 365 gedeckelt", () => {
    let karte = frisch;
    for (let i = 0; i < 20; i++) karte = { ...karte, ...sm2(karte, 3, T) } as Flashcard;
    const r = sm2(karte, 3, T);
    expect(r.srsIntervall).toBe(365);
  });

  it("EF fällt bei 'Schwer', bleibt aber ≥ 1.3", () => {
    let karte = { srsEf: 1.31 } as unknown as Flashcard;
    for (let i = 0; i < 10; i++) karte = { ...karte, ...sm2(karte, 1, T) } as Flashcard;
    expect(karte.srsEf).toBeGreaterThanOrEqual(1.3);
  });
});
