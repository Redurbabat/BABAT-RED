import type { DB } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../../database/redOsState";
import type { FitnessState, NutritionGoal, FitnessSettings } from "../models/fitness";

/* ============================================================
 * 🏋️ FitnessState — selbstheilender Zugriff auf db.redOs.fitness (Phase 1).
 *
 * Muster wie ros()/leseRedOs(): Writes NUR über fitnessState(db) (in-place
 * via ros), Lesen über leseFitness(db) (Kopie). createDefaultFitness() ist
 * REIN & deterministisch (kein uid()/Date) → in Lese-Pfaden gefahrlos und in
 * Tests reproduzierbar. `redOs.fitness` steht NICHT in createDefaultRedOs(),
 * daher wird der Teilbaum hier je Zugriff selbstheilend angelegt (Muster gym/
 * ops/music).
 * ============================================================ */

/** Feld-Version des Fitness-Teilbaums (additive Selbstheilung). */
export const FITNESS_STATE_VERSION = 1;

/** Stabiler Seed für das Standard-Ziel (deterministisch, kein uid()/Date). */
const SEED_TS = "2026-07-23T00:00:00.000Z";
export const SEED_GOAL_ID = "goal-4000-2026";

/** Standard-Ernährungsziel (PLAN_META.ziele + additives Fettband/Wasserziel). */
function seedGoal(): NutritionGoal {
  return {
    id: SEED_GOAL_ID,
    name: "Aufbau 4000",
    kcal: 4000,
    proteinG: 200,
    fettG: 125,
    khG: 518.75,
    fettMinG: 120,
    fettMaxG: 130,
    wasserZielMl: 2000,
    aktiv: true,
    createdAt: SEED_TS,
    updatedAt: SEED_TS,
    sourceType: "seed",
    sourceReference: "PLAN_META.ziele",
  };
}

function seedSettings(): FitnessSettings {
  return {
    einheitGewicht: "kg",
    einheitVolumen: "ml",
    aktivesZielProfilId: SEED_GOAL_ID,
    kalenderAuto: false, // nie automatisch
    kiFreigabe: false, // Spiegel auf ConsentService.health (Default false)
  };
}

/** Leerer, gültiger Fitness-Teilbaum mit Standard-Ziel + -Einstellungen. */
export function createDefaultFitness(): FitnessState {
  return {
    version: FITNESS_STATE_VERSION,
    profile: {},
    nutritionGoals: [seedGoal()],
    ingredients: [],
    ingredientCategories: [],
    recipes: [],
    recipeIngredients: [],
    mealPlanTemplates: [],
    mealPlanDays: [],
    mealSlots: [],
    mealEntries: [],
    mealCompletionLogs: [],
    groceryLists: [],
    groceryListItems: [],
    pantryItems: [],
    pantryTransactions: [],
    mealPrepSessions: [],
    mealPrepTasks: [],
    bodyMeasurements: [],
    progressPhotos: [],
    dailyCheckins: [],
    trainingPlans: [],
    workouts: [],
    workoutExercises: [],
    exercises: [],
    settings: seedSettings(),
    activityLogs: [],
    importJobs: [],
    importWarnings: [],
    tags: [],
  };
}

/** Fehlende Sub-Keys eines (evtl. alten/partiellen) Teilbaums in-place auffüllen.
 * Objekt-Identität bleibt erhalten (Mutatoren!). Kein Überschreiben vorhandener
 * Werte — nur `undefined`-Felder werden mit Defaults ergänzt. */
export function vervollstaendigeFitnessInPlace(f: Partial<FitnessState>): FitnessState {
  const d = createDefaultFitness();
  for (const k of Object.keys(d) as (keyof FitnessState)[]) {
    const soll = d[k];
    const wert = f[k];
    // Fehlend ODER falsch typisiert (korruptes Backup) → Default, sonst behalten.
    if (wert === undefined) {
      (f as Record<string, unknown>)[k] = soll;
    } else if (Array.isArray(soll) && !Array.isArray(wert)) {
      (f as Record<string, unknown>)[k] = soll;
    } else if (soll && typeof soll === "object" && !Array.isArray(soll) && (typeof wert !== "object" || wert === null)) {
      (f as Record<string, unknown>)[k] = soll;
    }
  }
  // settings-Unterfelder heilen (settings ist nach der Schleife garantiert ein Objekt)
  const s = f.settings as Partial<FitnessSettings>;
  const ds = seedSettings();
  for (const sk of Object.keys(ds) as (keyof FitnessSettings)[]) {
    if (s[sk] === undefined) (s as Record<string, unknown>)[sk] = ds[sk];
  }
  // version anheben (additiv, kein Feldabbau)
  if (typeof f.version !== "number" || f.version < FITNESS_STATE_VERSION) {
    f.version = FITNESS_STATE_VERSION;
  }
  return f as FitnessState;
}

/** Fitness-Zustand in einem Mutator sicherstellen (selbstheilend, in-place).
 * Schreiben IMMER hierüber — niemals über leseFitness (das gibt eine Kopie). */
export function fitnessState(db: DB): FitnessState {
  const r = ros(db);
  if (!r.fitness) r.fitness = createDefaultFitness();
  return vervollstaendigeFitnessInPlace(r.fitness);
}

/** Fitness-Zustand nur lesen, ohne die DB zu verändern (für Komponenten).
 * WICHTIG: leseRedOs liefert nur eine flache Kopie → verschachtelte Objekte
 * (settings/profile) teilen die Referenz mit dem persistierten Zustand. Da die
 * Selbstheilung diese Unterobjekte in-place ergänzt, werden sie hier VOR dem
 * Heilen isoliert kopiert — sonst mutiert ein reines Lesen den Store. */
export function leseFitness(db: DB): FitnessState {
  const f = leseRedOs(db).fitness;
  if (!f) return createDefaultFitness();
  const kopie: Partial<FitnessState> = { ...f };
  if (f.settings && typeof f.settings === "object") kopie.settings = { ...f.settings };
  if (f.profile && typeof f.profile === "object") kopie.profile = { ...f.profile };
  return vervollstaendigeFitnessInPlace(kopie);
}

/** Aktives Ernährungsziel (fällt auf das erste bzw. den Seed zurück). */
export function aktivesZiel(f: FitnessState): NutritionGoal {
  return f.nutritionGoals.find((g) => g.aktiv) ?? f.nutritionGoals[0] ?? seedGoal();
}
