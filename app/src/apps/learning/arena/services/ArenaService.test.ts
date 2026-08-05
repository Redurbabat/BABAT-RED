import { describe, it, expect } from "vitest";
import { arena, leseArena, spielKarten, beendeSpiel } from "./ArenaService";
import { createDefaultDB } from "../../../../database/schema";

describe("arena / leseArena", () => {
  it("frische DB → Default-Stand", () => {
    const db = createDefaultDB();
    expect(leseArena(db)).toEqual({ highscore: 0, letzterScore: 0, gespielt: 0, besteWelle: 0 });
  });
  it("arena() heilt selbst und legt den State an", () => {
    const db = createDefaultDB();
    const a = arena(db);
    a.highscore = 42;
    expect(leseArena(db).highscore).toBe(42);
  });
});

describe("spielKarten", () => {
  it("liefert immer ≥ 4 gültige Fragen (Fallback Demo)", () => {
    const fragen = spielKarten(createDefaultDB());
    expect(fragen.length).toBeGreaterThanOrEqual(4);
    for (const f of fragen) {
      expect(f.optionen.length).toBeGreaterThanOrEqual(2);
      expect(f.richtig).toBeGreaterThanOrEqual(0);
      expect(f.richtig).toBeLessThan(f.optionen.length);
      expect(f.optionen[f.richtig]).toBeTruthy();
    }
  });
});

describe("beendeSpiel", () => {
  it("aktualisiert Highscore/beste Welle und schreibt XP gut", () => {
    const db = createDefaultDB();
    beendeSpiel(120, 5)(db);
    let a = arena(db);
    expect(a.highscore).toBe(120);
    expect(a.letzterScore).toBe(120);
    expect(a.gespielt).toBe(1);
    expect(a.besteWelle).toBe(5);
    expect(db.redOs!.gamification!.xp).toBe(12); // floor(120/10)

    beendeSpiel(50, 3)(db);
    a = arena(db);
    expect(a.highscore).toBe(120);      // niedriger → bleibt
    expect(a.letzterScore).toBe(50);
    expect(a.gespielt).toBe(2);
    expect(a.besteWelle).toBe(5);
    expect(db.redOs!.gamification!.xp).toBe(17); // +floor(50/10)
  });
});
