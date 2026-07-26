import { describe, expect, it } from "vitest";
import { EXERCISES as AURA_EXERCISES } from "./auraExercises";
import { AURA_ID_ALIASES, GYM_UEBUNGEN } from "./uebungen";
import { planUebungen, TRAININGSPLAENE } from "./trainingsplaene";

describe("RED Gym exercise catalog", () => {
  it("integrates the complete AuraGym catalog", () => {
    expect(AURA_EXERCISES).toHaveLength(100);
    expect(GYM_UEBUNGEN.length).toBeGreaterThanOrEqual(100);
  });

  it("keeps stable and unique exercise ids", () => {
    const ids = GYM_UEBUNGEN.map((exercise) => exercise.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("bankdruecken");
    expect(ids).toContain("kniebeuge");
    expect(ids).toContain("kreuzheben");
    // Welle G2: Übungen der 5-Tage-Rotation (2 neue Core + 2 Aura-Aliase)
    expect(ids).toContain("ueberkopf_trizeps");
    expect(ids).toContain("brustgest_rudern");
    expect(ids).toContain("butterfly");
    expect(ids).toContain("beinstrecker");
  });

  it("provides usable coaching content for every exercise", () => {
    for (const exercise of GYM_UEBUNGEN) {
      expect(exercise.name.trim().length).toBeGreaterThan(2);
      expect(exercise.schritte.length).toBeGreaterThanOrEqual(3);
      expect(exercise.muskeln.length).toBeGreaterThan(0);
      expect(exercise.animationType ?? "push").toMatch(/^(push|pull|squat|hinge|press|curl|crunch|plank|raise|lunges)$/);
    }
  });

  it("maps every Aura alias onto an existing core exercise id", () => {
    // Wächter gegen Tipp-Aliase (ar3→hammer_curl statt hammercurl): ein Alias,
    // der ins Leere zeigt, spaltet den Trainingsverlauf der Übung.
    const ids = new Set(GYM_UEBUNGEN.map((exercise) => exercise.id));
    for (const ziel of Object.values(AURA_ID_ALIASES)) expect(ids.has(ziel)).toBe(true);
  });

  it("resolves every existing training plan exercise", () => {
    // G3.2-Validator: gilt für Alt-Pläne (uebungIds) UND neue Pläne (uebungen) —
    // ein Tippfehler in einer uebungId fiele sonst erst im Live-Training auf.
    const ids = new Set(GYM_UEBUNGEN.map((exercise) => exercise.id));
    for (const plan of TRAININGSPLAENE) {
      const eintraege = planUebungen(plan);
      expect(eintraege.length).toBeGreaterThan(0);
      for (const eintrag of eintraege) {
        expect(ids.has(eintrag.uebungId)).toBe(true);
        expect(eintrag.saetze).toBeGreaterThanOrEqual(1);
        expect(eintrag.wdhVon).toBeGreaterThanOrEqual(1);
        expect(eintrag.wdhBis).toBeGreaterThanOrEqual(eintrag.wdhVon);
        expect(eintrag.pauseSek).toBeGreaterThanOrEqual(30);
      }
    }
  });
});
