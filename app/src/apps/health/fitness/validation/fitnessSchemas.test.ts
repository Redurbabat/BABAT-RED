import { describe, it, expect } from "vitest";
import {
  zNutritionGoalInput,
  zRecipeInput,
  zMealEntryInput,
  zMealCompletionLogPersisted,
  zPantryReservationPersisted,
  zFitnessSavedViewPersisted,
  zFitnessImportJobPersisted,
  zFitnessStateEnvelope,
  parseZeile,
  sanitizeFitnessState,
} from "./fitnessSchemas";
import { SEED_GOAL_ID } from "../services/FitnessState";
import { WASSER_ZIEL_ML } from "../../gesundheit/services/GesundheitKonstanten";

describe("fitnessSchemas — Import-Grenze", () => {
  it("gültiges Ziel wird geparst (mit Default-Wasserziel)", () => {
    const r = parseZeile(zNutritionGoalInput, { name: "Aufbau", kcal: 4000, proteinG: 200, fettG: 125, khG: 518.75 });
    expect(r.ok).toBe(true);
    expect(r.wert?.wasserZielMl).toBe(WASSER_ZIEL_ML); // gemeinsamer Health-Default
  });

  it("negative/fehlende Werte werden abgewiesen (mit Feld-Hinweis)", () => {
    const neg = parseZeile(zNutritionGoalInput, { name: "X", kcal: -1, proteinG: 0, fettG: 0, khG: 0 });
    expect(neg.ok).toBe(false);
    expect(neg.fehler).toContain("kcal");
    const leer = parseZeile(zNutritionGoalInput, { name: "", kcal: 1, proteinG: 0, fettG: 0, khG: 0 });
    expect(leer.ok).toBe(false);
  });

  it("Rezept-Portionen defaulten auf 1", () => {
    const r = parseZeile(zRecipeInput, { name: "Oats", proteinG: 30, khG: 60, fettG: 10 });
    expect(r.ok).toBe(true);
    expect(r.wert?.portionen).toBe(1);
  });

  it("MealEntry braucht ein ISO-Datum MIT Kalenderprüfung", () => {
    expect(parseZeile(zMealEntryInput, { date: "2026-07-24", proteinG: 10, khG: 10, fettG: 5 }).ok).toBe(true);
    expect(parseZeile(zMealEntryInput, { date: "24.07.2026", proteinG: 10, khG: 10, fettG: 5 }).ok).toBe(false);
    // formal passend, aber kein echtes Datum → abgewiesen
    expect(parseZeile(zMealEntryInput, { date: "2026-13-45", proteinG: 0, khG: 0, fettG: 0 }).ok).toBe(false);
    expect(parseZeile(zMealEntryInput, { date: "2026-02-30", proteinG: 0, khG: 0, fettG: 0 }).ok).toBe(false);
  });
});

describe("fitnessSchemas — sanitizeFitnessState (Restore)", () => {
  it("Müll/kein Objekt → gültiger Default mit Seed-Ziel", () => {
    const f = sanitizeFitnessState(null);
    expect(f.nutritionGoals[0].id).toBe(SEED_GOAL_ID);
    expect(sanitizeFitnessState("kaputt").mealEntries).toEqual([]);
    expect(sanitizeFitnessState(42).version).toBeGreaterThanOrEqual(1);
  });

  it("falsch typisierte Array-Felder werden zu [] geheilt, gültige bleiben", () => {
    const f = sanitizeFitnessState({
      version: 1,
      ingredients: "kaputt", // falsch typisiert → []
      mealEntries: [{ id: "m1", date: "2026-07-24", proteinG: 1, khG: 1, fettG: 1, kcal: 17, quelle: "frei", createdAt: "x", updatedAt: "x", sourceType: "manual" }],
    });
    expect(f.ingredients).toEqual([]);
    expect(f.mealEntries).toHaveLength(1);
    expect(f.settings.einheitGewicht).toBe("kg"); // fehlend → geheilt
  });

  it("bewahrt gültige optionale Top-Level-Felder (seededPlanId) beim Restore", () => {
    const f = sanitizeFitnessState({ version: 1, seededPlanId: "mealplan-4000-2026", nutritionGoals: [] });
    expect(f.seededPlanId).toBe("mealplan-4000-2026"); // nicht verworfen
  });

  it("wirft nie", () => {
    expect(() => sanitizeFitnessState(undefined)).not.toThrow();
    expect(() => sanitizeFitnessState({ settings: 5 })).not.toThrow();
  });

  it("liefert die vollständige Phase-2.1-Persistenzhülle", () => {
    const f = sanitizeFitnessState({
      mealPlanTemplateDays: "kaputt",
      pantryReservations: null,
      savedViews: 7,
    });
    expect(zFitnessStateEnvelope.safeParse(f).success).toBe(true);
  });
});

describe("fitnessSchemas — Phase-2.1-Persistenzfelder", () => {
  const entity = {
    id: "id-1",
    createdAt: "2026-07-24T08:00:00.000Z",
    updatedAt: "2026-07-24T08:00:00.000Z",
    sourceType: "manual" as const,
  };

  it("prüft Completion-Status einschließlich teilweise/übersprungen", () => {
    expect(zMealCompletionLogPersisted.safeParse({
      id: "c1",
      date: "2026-07-24",
      mealSlotId: "slot-1",
      status: "teilweise",
      anteilProzent: 50,
    }).success).toBe(true);
    expect(zMealCompletionLogPersisted.safeParse({
      id: "c2",
      date: "2026-07-24",
      mealSlotId: "slot-1",
      status: "teilweise",
      anteilProzent: 120,
    }).success).toBe(false);
    expect(zMealCompletionLogPersisted.safeParse({
      id: "c3",
      date: "2026-07-24",
      mealSlotId: "slot-1",
      status: "uebersprungen",
    }).success).toBe(true);
  });

  it("prüft Vorratsreservierungen und gespeicherte Filter", () => {
    expect(zPantryReservationPersisted.safeParse({
      ...entity,
      pantryItemId: "pantry-1",
      menge: 600,
      einheit: "g",
      status: "aktiv",
      fuerDatum: "2026-07-26",
      grund: "meal-prep",
    }).success).toBe(true);
    expect(zPantryReservationPersisted.safeParse({
      ...entity,
      pantryItemId: "pantry-1",
      menge: -1,
      einheit: "g",
      status: "aktiv",
      grund: "manual",
    }).success).toBe(false);

    expect(zFitnessSavedViewPersisted.safeParse({
      ...entity,
      name: "Protein-Rezepte",
      bereich: "rezepte",
      filterJson: "{\"proteinMin\":30}",
    }).success).toBe(true);
    expect(zFitnessSavedViewPersisted.safeParse({
      ...entity,
      name: "Defekt",
      bereich: "rezepte",
      filterJson: "{",
    }).success).toBe(false);
  });

  it("akzeptiert PDF-Jobs mit robusten Status- und Dateimetadaten", () => {
    const job = {
      id: "import-pdf-1",
      quelle: "pdf",
      status: "completed",
      startedAt: "2026-07-24T08:00:00.000Z",
      finishedAt: "2026-07-24T08:00:01.000Z",
      mimeType: "application/pdf",
      fileSizeBytes: 1024,
      checksumSha256: "a".repeat(64),
      sourceVersion: "2026-07",
      zeilenGesamt: 8,
      zeilenUebernommen: 8,
      warnungen: 0,
      fehler: 0,
    };
    expect(zFitnessImportJobPersisted.safeParse(job).success).toBe(true);
    expect(zFitnessImportJobPersisted.safeParse({ ...job, quelle: "docx" }).success).toBe(false);
    expect(zFitnessImportJobPersisted.safeParse({ ...job, fileSizeBytes: -1 }).success).toBe(false);
  });
});
