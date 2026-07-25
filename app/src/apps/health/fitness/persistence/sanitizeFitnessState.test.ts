import { describe, expect, it } from "vitest";
import {
  aktivesZiel,
  FITNESS_STATE_VERSION,
  sanitizeFitnessState,
  SEED_GOAL_ID,
} from "./sanitizeFitnessState";
import { makroSumme } from "../calculations/FitnessMakroService";
import { WASSER_ZIEL_ML } from "../../gesundheit/services/GesundheitKonstanten";

describe("sanitizeFitnessState — pure Persistenzgrenze", () => {
  it("heilt neue Collections und korrupte Top-Level-Werte deterministisch", () => {
    const geheilt = sanitizeFitnessState({
      version: Number.NaN,
      settings: [],
      nutritionGoals: "kaputt",
      mealPlanTemplateDays: "kaputt",
      pantryReservations: null,
      savedViews: {},
    });

    expect(geheilt.version).toBe(FITNESS_STATE_VERSION);
    expect(geheilt.activeNutritionGoalId).toBe(SEED_GOAL_ID);
    expect(geheilt.nutritionGoals[0].id).toBe(SEED_GOAL_ID);
    expect(geheilt.mealPlanTemplateDays).toEqual([]);
    expect(geheilt.pantryReservations).toEqual([]);
    expect(geheilt.savedViews).toEqual([]);
    expect(geheilt.settings).toEqual({
      einheitGewicht: "kg",
      einheitVolumen: "ml",
      kalenderAuto: false,
    });
  });

  it("migriert alte Completion- und Import-Metadaten additiv und idempotent", () => {
    const roh = {
      mealCompletionLogs: [
        { id: "c1", date: "2026-07-24", mealSlotId: "slot-1", done: true },
        { id: "c2", date: "2026-07-24", mealSlotId: "slot-2", done: false },
      ],
      importJobs: [{
        id: "import-1",
        zeit: "2026-07-24T08:00:00.000Z",
        quelle: "pdf",
        dateiname: "plan.pdf",
        zeilenGesamt: 10,
        zeilenUebernommen: 8,
        warnungen: 2,
      }],
    };

    const einmal = sanitizeFitnessState(roh);
    const zweimal = sanitizeFitnessState(einmal);

    expect(einmal.mealCompletionLogs.map((log) => log.status)).toEqual(["erledigt", "offen"]);
    expect(einmal.mealCompletionLogs[0].done).toBe(true);
    expect(einmal.importJobs[0]).toMatchObject({
      quelle: "pdf",
      status: "partial",
      startedAt: "2026-07-24T08:00:00.000Z",
      zeilenGesamt: 10,
      zeilenUebernommen: 8,
      warnungen: 2,
      fehler: 0,
    });
    expect(zweimal).toEqual(einmal);
    // Der pure Sanitizer verändert die Restore-Eingabe nicht.
    expect("status" in roh.mealCompletionLogs[0]).toBe(false);
    expect("startedAt" in roh.importJobs[0]).toBe(false);
  });

  it("materialisiert ein gültiges Ziel und normalisiert Legacy-Aktivflags eindeutig", () => {
    const leer = sanitizeFitnessState({ nutritionGoals: [] });
    expect(leer.nutritionGoals).toHaveLength(1);
    expect(leer.nutritionGoals[0].id).toBe(SEED_GOAL_ID);
    expect(leer.activeNutritionGoalId).toBe(SEED_GOAL_ID);
    expect(leer.nutritionGoals.filter((ziel) => ziel.aktiv)).toHaveLength(1);

    const ohneId = sanitizeFitnessState({
      nutritionGoals: [{ name: "Alt", aktiv: true }],
    });
    expect(ohneId.nutritionGoals.some((ziel) => ziel.id === SEED_GOAL_ID)).toBe(true);
    expect(ohneId.nutritionGoals.find((ziel) => ziel.id === SEED_GOAL_ID)?.aktiv).toBe(true);
    expect(ohneId.nutritionGoals.filter((ziel) => ziel.aktiv)).toHaveLength(1);
    expect(ohneId.nutritionGoals.find((ziel) => ziel.id !== SEED_GOAL_ID)).toMatchObject({
      id: "legacy-goal-1",
      name: "Alt",
      kcal: 0,
      proteinG: 0,
      fettG: 0,
      khG: 0,
      wasserZielMl: WASSER_ZIEL_ML,
      aktiv: false,
    });

    const mehrereAktiv = sanitizeFitnessState({
      activeNutritionGoalId: "ziel-b",
      nutritionGoals: [
        { id: "ziel-a", aktiv: true },
        { id: "ziel-b", aktiv: true },
      ],
    });
    expect(mehrereAktiv.activeNutritionGoalId).toBe("ziel-b");
    expect(mehrereAktiv.nutritionGoals.map((ziel) => [ziel.id, ziel.aktiv])).toEqual([
      ["ziel-a", false],
      ["ziel-b", true],
    ]);
    expect(sanitizeFitnessState(mehrereAktiv)).toEqual(mehrereAktiv);
  });

  it("filtert primitive Arrayelemente und normalisiert UI-kritische Zahlen", () => {
    const geheilt = sanitizeFitnessState({
      nutritionGoals: [
        null,
        "kaputt",
        [],
        {
          id: "ziel-kaputt",
          name: "",
          kcal: Number.NaN,
          proteinG: -10,
          fettG: Number.POSITIVE_INFINITY,
          khG: null,
          wasserZielMl: -1,
          aktiv: true,
          zukunft: { bleibt: true },
        },
      ],
      mealEntries: [
        null,
        "kaputt",
        [],
        {
          date: "2026-02-30",
          proteinG: Number.NaN,
          khG: -5,
          fettG: Number.POSITIVE_INFINITY,
          kcal: "17",
          menge: -2,
          quelle: "unbekannt",
          zukunft: { bleibt: true },
        },
      ],
      ingredients: [null, "kaputt", [], { id: "ingredient-ok", name: "Hafer" }],
      tags: [null, "kaputt", { id: "tag-ok", name: "Protein" }],
      mealPlanDays: [new Date("2026-07-24T00:00:00.000Z"), { id: "day-ok" }],
    });

    expect(geheilt.nutritionGoals).toHaveLength(1);
    expect(geheilt.nutritionGoals[0]).toMatchObject({
      id: "ziel-kaputt",
      name: "Ziel 1",
      kcal: 0,
      proteinG: 0,
      fettG: 0,
      khG: 0,
      wasserZielMl: WASSER_ZIEL_ML,
      aktiv: true,
      zukunft: { bleibt: true },
    });
    expect(geheilt.mealEntries).toHaveLength(1);
    expect(geheilt.mealEntries[0]).toMatchObject({
      id: "legacy-meal-entry-1",
      date: "1970-01-01",
      proteinG: 0,
      khG: 0,
      fettG: 0,
      kcal: 0,
      menge: 0,
      quelle: "frei",
      zukunft: { bleibt: true },
    });
    expect(geheilt.ingredients).toEqual([{ id: "ingredient-ok", name: "Hafer" }]);
    expect(geheilt.tags).toEqual([{ id: "tag-ok", name: "Protein" }]);
    expect(geheilt.mealPlanDays).toEqual([{ id: "day-ok" }]);

    const summe = makroSumme(geheilt.mealEntries);
    expect(summe).toEqual({ proteinG: 0, khG: 0, fettG: 0, kcal: 0 });
    expect(Object.values(summe).every(Number.isFinite)).toBe(true);
  });

  it("aktivesZiel bleibt auch bei direkt übergebenen korrupten Arrays crashfrei", () => {
    const kaputt = {
      nutritionGoals: [null, "kaputt"],
    } as unknown as Parameters<typeof aktivesZiel>[0];
    expect(() => aktivesZiel(kaputt)).not.toThrow();
    expect(aktivesZiel(kaputt)).toMatchObject({
      id: SEED_GOAL_ID,
      wasserZielMl: WASSER_ZIEL_ML,
    });
    expect(aktivesZiel(null as unknown as Parameters<typeof aktivesZiel>[0]).id).toBe(SEED_GOAL_ID);
  });

  it("bewahrt unbekannte und Legacy-Felder, klont sie aber tief", () => {
    const roh = {
      settings: {
        einheitGewicht: "kg",
        einheitVolumen: "ml",
        kalenderAuto: false,
        kiFreigabe: true,
        zukunft: { modus: "neu" },
      },
      zukunftsCollection: [{ id: "future", nested: { wert: 1 } }],
    };

    const geheilt = sanitizeFitnessState(roh) as unknown as Record<string, unknown>;
    const zukunft = geheilt.zukunftsCollection as Array<{ nested: { wert: number } }>;
    zukunft[0].nested.wert = 2;

    expect((geheilt.settings as { kiFreigabe?: boolean }).kiFreigabe).toBe(true);
    expect(roh.zukunftsCollection[0].nested.wert).toBe(1);
  });
});
