import { describe, it, expect } from "vitest";
import type { DB } from "../../../../database/schema";
import {
  fitnessState,
  leseFitness,
  createDefaultFitness,
  aktivesZiel,
  vervollstaendigeFitnessInPlace,
  FITNESS_STATE_VERSION,
  SEED_GOAL_ID,
} from "./FitnessState";

const leereDb = () => ({}) as unknown as DB;

describe("FitnessState", () => {
  it("createDefaultFitness ist rein & deterministisch (gleiche Ids/Werte)", () => {
    const a = createDefaultFitness();
    const b = createDefaultFitness();
    expect(a).toEqual(b); // kein uid()/Date → stabil
    expect(a.version).toBe(FITNESS_STATE_VERSION);
    expect(a.nutritionGoals).toHaveLength(1);
    expect(a.nutritionGoals[0].id).toBe(SEED_GOAL_ID);
    expect(aktivesZiel(a).kcal).toBe(4000);
    expect(a.settings.kalenderAuto).toBe(false);
    expect(a.settings.kiFreigabe).toBe(false);
  });

  it("fitnessState legt den Teilbaub auf leerer DB an und persistiert ihn in-place", () => {
    const db = leereDb();
    const f = fitnessState(db);
    expect(f.nutritionGoals[0].kcal).toBe(4000);
    // in db.redOs.fitness geschrieben (selbstheilend über ros)
    expect(db.redOs?.fitness).toBeDefined();
    // zweiter Aufruf = dieselbe Referenz (kein Duplikat, idempotent)
    const f2 = fitnessState(db);
    expect(f2).toBe(db.redOs!.fitness);
    expect(f2.nutritionGoals).toHaveLength(1);
  });

  it("fitnessState bewahrt vorhandene Werte und heilt nur fehlende Felder", () => {
    const db = leereDb();
    // partieller Teilbaum: eigenes Ziel, alle anderen Arrays fehlen
    (db as unknown as { redOs: { fitness: unknown } }).redOs = {
      fitness: {
        version: 1,
        nutritionGoals: [
          { id: "eigen", name: "Definition", kcal: 2800, proteinG: 200, fettG: 90, khG: 300, wasserZielMl: 3000, aktiv: true, createdAt: "x", updatedAt: "x", sourceType: "manual" },
        ],
      },
    };
    const f = fitnessState(db);
    expect(f.nutritionGoals[0].id).toBe("eigen"); // NICHT überschrieben
    expect(aktivesZiel(f).kcal).toBe(2800);
    expect(f.mealEntries).toEqual([]); // fehlendes Feld geheilt
    expect(f.settings.kalenderAuto).toBe(false); // Settings geheilt
    expect(f.ingredients).toEqual([]);
  });

  it("leseFitness verändert die DB NICHT (reiner Lesepfad)", () => {
    const db = leereDb();
    const f = leseFitness(db);
    expect(f.nutritionGoals[0].kcal).toBe(4000);
    expect(db.redOs).toBeUndefined(); // kein Seiteneffekt
  });

  it("leseFitness mutiert NICHT das persistierte settings-Objekt (Referenz-Isolation)", () => {
    const db = leereDb();
    // persistiertes settings mit fehlendem Unterfeld (einheitVolumen)
    const persistiert = { einheitGewicht: "kg" as const, kalenderAuto: false, kiFreigabe: false };
    (db as unknown as { redOs: { fitness: unknown } }).redOs = {
      fitness: { settings: persistiert, nutritionGoals: [] },
    };
    const gelesen = leseFitness(db);
    // die Kopie ist vollständig geheilt …
    expect(gelesen.settings.einheitVolumen).toBe("ml");
    // … das persistierte Objekt bleibt aber unangetastet (kein Store-Write beim Lesen)
    expect("einheitVolumen" in persistiert).toBe(false);
    expect(gelesen.settings).not.toBe(persistiert);
  });

  it("vervollstaendigeFitnessInPlace hebt eine alte Version an und behält die Objekt-Identität", () => {
    const partial = { version: 0, nutritionGoals: [] as never[] };
    const geheilt = vervollstaendigeFitnessInPlace(partial);
    expect(geheilt).toBe(partial); // Identität erhalten (Mutatoren!)
    expect(geheilt.version).toBe(FITNESS_STATE_VERSION);
    expect(geheilt.mealPrepSessions).toEqual([]);
    expect(geheilt.settings.einheitGewicht).toBe("kg");
  });

  it("heilt falsch typisierte Felder aus korruptem Backup, ohne zu werfen", () => {
    // settings als Zahl, ingredients als String → dürfen keinen Wurf auslösen
    const kaputt = { settings: 5, ingredients: "kaputt", nutritionGoals: null } as unknown as Record<string, unknown>;
    expect(() => vervollstaendigeFitnessInPlace(kaputt)).not.toThrow();
    const g = vervollstaendigeFitnessInPlace(kaputt);
    expect(g.settings.kalenderAuto).toBe(false); // Default-Objekt gesetzt
    expect(g.ingredients).toEqual([]);
    expect(Array.isArray(g.nutritionGoals)).toBe(true);
    // fitnessState mit korruptem Teilbaum wirft ebenfalls nicht
    const db = leereDb();
    (db as unknown as { redOs: { fitness: unknown } }).redOs = { fitness: { settings: 7 } };
    expect(() => fitnessState(db)).not.toThrow();
    expect(fitnessState(db).settings.einheitVolumen).toBe("ml");
  });
});
