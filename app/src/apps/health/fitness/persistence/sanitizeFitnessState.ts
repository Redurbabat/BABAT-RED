import type {
  FitnessImportStatus,
  FitnessSettings,
  FitnessState,
  MealCompletionStatus,
  NutritionGoal,
} from "../models/fitness";
import { WASSER_ZIEL_ML } from "../../gesundheit/services/GesundheitKonstanten";

/**
 * Boot-leichte, synchrone Fitness-Persistenzgrenze.
 *
 * Diese Datei importiert absichtlich weder Zod noch den zentralen DB-Store.
 * Dadurch kann der Store den Sanitizer beim Start verwenden, ohne einen
 * Feature-/Store-Zyklus oder die Import-Schemas in den Boot-Pfad zu ziehen.
 */

/** Feld-Version des Fitness-Teilbaums (additive Selbstheilung). */
export const FITNESS_STATE_VERSION = 2;

/** Stabiler Seed für das Standard-Ziel (deterministisch, kein uid()/Date). */
const SEED_TS = "2026-07-23T00:00:00.000Z";
const UNKNOWN_IMPORT_TS = "1970-01-01T00:00:00.000Z";
const UNKNOWN_DATE = "1970-01-01";
export const SEED_GOAL_ID = "goal-4000-2026";

const FITNESS_ENTITY_ARRAY_KEYS = [
  "nutritionGoals",
  "ingredients",
  "ingredientCategories",
  "recipes",
  "recipeIngredients",
  "mealPlanTemplates",
  "mealPlanTemplateDays",
  "mealPlanDays",
  "mealSlots",
  "mealEntries",
  "mealCompletionLogs",
  "groceryLists",
  "groceryListItems",
  "pantryItems",
  "pantryTransactions",
  "pantryReservations",
  "mealPrepSessions",
  "mealPrepTasks",
  "bodyMeasurements",
  "progressPhotos",
  "dailyCheckins",
  "trainingPlans",
  "workouts",
  "workoutExercises",
  "exercises",
  "activityLogs",
  "importJobs",
  "importWarnings",
  "savedViews",
  "tags",
] as const satisfies readonly (keyof FitnessState)[];

const FITNESS_SOURCES = new Set([
  "manual",
  "seed",
  "import-xlsx",
  "import-csv",
  "import-pdf",
  "adapter",
  "bridge",
  "ai-suggested",
]);

const COMPLETION_STATUSES = new Set<MealCompletionStatus>([
  "offen",
  "erledigt",
  "teilweise",
  "uebersprungen",
]);

const IMPORT_STATUSES = new Set<FitnessImportStatus>([
  "pending",
  "running",
  "completed",
  "partial",
  "failed",
  "cancelled",
]);

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  if (typeof wert !== "object" || wert === null || Array.isArray(wert)) return false;
  const prototyp = Object.getPrototypeOf(wert);
  return prototyp === Object.prototype || prototyp === null;
}

function istNichtLeererString(wert: unknown): wert is string {
  return typeof wert === "string" && wert.trim().length > 0;
}

function nichtNegativeGanzzahl(wert: unknown): number {
  return typeof wert === "number" && Number.isFinite(wert) && wert >= 0
    ? Math.floor(wert)
    : 0;
}

function nichtNegativeZahl(wert: unknown, fallback = 0): number {
  return typeof wert === "number" && Number.isFinite(wert) && wert >= 0
    ? wert
    : fallback;
}

function istIsoDatum(wert: unknown): wert is string {
  if (typeof wert !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(wert)) return false;
  const [jahr, monat, tag] = wert.split("-").map(Number);
  const datum = new Date(Date.UTC(jahr, monat - 1, tag));
  return datum.getUTCFullYear() === jahr
    && datum.getUTCMonth() === monat - 1
    && datum.getUTCDate() === tag;
}

function naechsteLegacyId(
  eintrag: Record<string, unknown>,
  index: number,
  prefix: string,
  belegteIds: Set<string>,
): void {
  if (istNichtLeererString(eintrag.id)) return;
  const basis = `${prefix}-${index + 1}`;
  let id = basis;
  let suffix = 2;
  while (belegteIds.has(id)) {
    id = `${basis}-${suffix}`;
    suffix++;
  }
  eintrag.id = id;
  belegteIds.add(id);
}

function normalisiereEntityBasis(
  eintrag: Record<string, unknown>,
  index: number,
  prefix: string,
  belegteIds: Set<string>,
): void {
  naechsteLegacyId(eintrag, index, prefix, belegteIds);
  if (!istNichtLeererString(eintrag.createdAt)) eintrag.createdAt = SEED_TS;
  if (!istNichtLeererString(eintrag.updatedAt)) eintrag.updatedAt = SEED_TS;
  if (!FITNESS_SOURCES.has(String(eintrag.sourceType))) eintrag.sourceType = "manual";
}

function filtereEntityArraysInPlace(f: Record<string, unknown>): void {
  for (const key of FITNESS_ENTITY_ARRAY_KEYS) {
    const liste = f[key] as unknown[];
    let zielIndex = 0;
    for (const eintrag of liste) {
      if (istObjekt(eintrag)) {
        liste[zielIndex] = eintrag;
        zielIndex++;
      }
    }
    liste.length = zielIndex;
  }
}

/** JSON-nahe Fitness-Daten tief klonen, ohne Browser-API-Abhängigkeit. */
export function kloneFitnessDaten<T>(wert: T, gesehen = new WeakMap<object, unknown>()): T {
  if (wert === null || typeof wert !== "object") return wert;
  if (wert instanceof Date) return new Date(wert.getTime()) as T;

  const bekannt = gesehen.get(wert);
  if (bekannt !== undefined) return bekannt as T;

  if (Array.isArray(wert)) {
    const ausgabe: unknown[] = [];
    gesehen.set(wert, ausgabe);
    for (const eintrag of wert) ausgabe.push(kloneFitnessDaten(eintrag, gesehen));
    return ausgabe as T;
  }

  const ausgabe: Record<string, unknown> = {};
  gesehen.set(wert, ausgabe);
  for (const [key, eintrag] of Object.entries(wert)) {
    ausgabe[key] = kloneFitnessDaten(eintrag, gesehen);
  }
  return ausgabe as T;
}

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
    wasserZielMl: WASSER_ZIEL_ML,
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
    kalenderAuto: false,
    // Kein kiFreigabe-Default: ConsentService.health bleibt autoritativ.
  };
}

/** Leerer, gültiger Fitness-Teilbaum mit Standard-Ziel + -Einstellungen. */
export function createDefaultFitness(): FitnessState {
  return {
    version: FITNESS_STATE_VERSION,
    activeNutritionGoalId: SEED_GOAL_ID,
    profile: {},
    nutritionGoals: [seedGoal()],
    ingredients: [],
    ingredientCategories: [],
    recipes: [],
    recipeIngredients: [],
    mealPlanTemplates: [],
    mealPlanTemplateDays: [],
    mealPlanDays: [],
    mealSlots: [],
    mealEntries: [],
    mealCompletionLogs: [],
    groceryLists: [],
    groceryListItems: [],
    pantryItems: [],
    pantryTransactions: [],
    pantryReservations: [],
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
    savedViews: [],
    tags: [],
  };
}

function normalisiereCompletionLogs(f: Record<string, unknown>): void {
  if (!Array.isArray(f.mealCompletionLogs)) return;
  for (const eintrag of f.mealCompletionLogs) {
    if (!istObjekt(eintrag)) continue;
    if (!COMPLETION_STATUSES.has(eintrag.status as MealCompletionStatus)) {
      eintrag.status = eintrag.done === true ? "erledigt" : "offen";
    }
  }
}

function leiteImportStatusAb(job: Record<string, unknown>): FitnessImportStatus {
  if (IMPORT_STATUSES.has(job.status as FitnessImportStatus)) {
    return job.status as FitnessImportStatus;
  }
  const gesamt = nichtNegativeGanzzahl(job.zeilenGesamt);
  const uebernommen = nichtNegativeGanzzahl(job.zeilenUebernommen);
  const warnungen = nichtNegativeGanzzahl(job.warnungen);
  const fehler = nichtNegativeGanzzahl(job.fehler);
  if (fehler > 0 && uebernommen === 0) return "failed";
  if (fehler > 0 || warnungen > 0 || uebernommen < gesamt) return "partial";
  return "completed";
}

function normalisiereImportJobs(f: Record<string, unknown>): void {
  if (!Array.isArray(f.importJobs)) return;
  for (const eintrag of f.importJobs) {
    if (!istObjekt(eintrag)) continue;
    if (eintrag.quelle === "import-pdf") eintrag.quelle = "pdf";
    if (!["xlsx", "csv", "pdf", "anki-txt"].includes(String(eintrag.quelle))) {
      eintrag.quelle = "csv";
    }
    eintrag.status = leiteImportStatusAb(eintrag);
    if (!istNichtLeererString(eintrag.startedAt)) {
      eintrag.startedAt = istNichtLeererString(eintrag.zeit) ? eintrag.zeit : UNKNOWN_IMPORT_TS;
    }
    eintrag.zeilenGesamt = nichtNegativeGanzzahl(eintrag.zeilenGesamt);
    eintrag.zeilenUebernommen = nichtNegativeGanzzahl(eintrag.zeilenUebernommen);
    eintrag.warnungen = nichtNegativeGanzzahl(eintrag.warnungen);
    eintrag.fehler = nichtNegativeGanzzahl(eintrag.fehler);
  }
}

function bestimmeAktiveZielId(f: Record<string, unknown>): string {
  const goals = Array.isArray(f.nutritionGoals)
    ? f.nutritionGoals.filter(istObjekt)
    : [];
  const ids = new Set(
    goals
      .map((goal) => goal.id)
      .filter(istNichtLeererString),
  );

  const settings = istObjekt(f.settings) ? f.settings : {};
  const profile = istObjekt(f.profile) ? f.profile : {};
  const legacyAktiv = goals.find((goal) => goal.aktiv === true)?.id;
  const erstesZiel = goals.find((goal) => istNichtLeererString(goal.id))?.id;
  const kandidaten = [
    f.activeNutritionGoalId,
    settings.aktivesZielProfilId,
    profile.aktivesZielProfilId,
    legacyAktiv,
    erstesZiel,
  ];

  for (const kandidat of kandidaten) {
    if (istNichtLeererString(kandidat) && ids.has(kandidat)) return kandidat;
  }
  return SEED_GOAL_ID;
}

function normalisiereNutritionGoalFelder(
  goal: Record<string, unknown>,
  index: number,
  belegteIds: Set<string>,
): void {
  normalisiereEntityBasis(goal, index, "legacy-goal", belegteIds);
  if (!istNichtLeererString(goal.name)) goal.name = `Ziel ${index + 1}`;
  goal.kcal = nichtNegativeZahl(goal.kcal);
  goal.proteinG = nichtNegativeZahl(goal.proteinG);
  goal.fettG = nichtNegativeZahl(goal.fettG);
  goal.khG = nichtNegativeZahl(goal.khG);
  goal.wasserZielMl = nichtNegativeZahl(goal.wasserZielMl, WASSER_ZIEL_ML);
  if ("fettMinG" in goal) goal.fettMinG = nichtNegativeZahl(goal.fettMinG);
  if ("fettMaxG" in goal) goal.fettMaxG = nichtNegativeZahl(goal.fettMaxG);
}

/**
 * Stellt eine referenzierbare Zielliste her und normalisiert das alte
 * `aktiv`-Flag auf genau den Datensatz, auf den die kanonische ID zeigt.
 */
function normalisiereNutritionGoals(f: Record<string, unknown>): void {
  const goals = f.nutritionGoals as Record<string, unknown>[];
  const hatGueltigeId = goals.some((goal) => istNichtLeererString(goal.id));
  if (!hatGueltigeId) goals.push(seedGoal() as unknown as Record<string, unknown>);

  const aktiveId = bestimmeAktiveZielId(f);
  f.activeNutritionGoalId = aktiveId;

  const belegteIds = new Set(
    goals.map((goal) => goal.id).filter(istNichtLeererString),
  );
  let kanonischesZielMarkiert = false;
  for (const [index, goal] of goals.entries()) {
    normalisiereNutritionGoalFelder(goal, index, belegteIds);
    const istKanonisch = !kanonischesZielMarkiert && goal.id === aktiveId;
    goal.aktiv = istKanonisch;
    if (istKanonisch) kanonischesZielMarkiert = true;
  }
}

function normalisiereBodyMeasurements(f: Record<string, unknown>): void {
  const liste = f.bodyMeasurements as Record<string, unknown>[];
  const belegteIds = new Set(
    liste.map((m) => m.id).filter(istNichtLeererString),
  );
  for (const [index, m] of liste.entries()) {
    normalisiereEntityBasis(m, index, "legacy-measurement", belegteIds);
    if (!istIsoDatum(m.date)) m.date = UNKNOWN_DATE;
    if (typeof m.typ !== "string" || !m.typ) m.typ = "taille";
    if ("wertCm" in m) m.wertCm = nichtNegativeZahl(m.wertCm);
    if ("prozent" in m) m.prozent = nichtNegativeZahl(m.prozent);
  }
}

function normalisiereMealEntries(f: Record<string, unknown>): void {
  const entries = f.mealEntries as Record<string, unknown>[];
  const belegteIds = new Set(
    entries.map((entry) => entry.id).filter(istNichtLeererString),
  );
  for (const [index, entry] of entries.entries()) {
    normalisiereEntityBasis(entry, index, "legacy-meal-entry", belegteIds);
    if (!istIsoDatum(entry.date)) entry.date = UNKNOWN_DATE;
    entry.proteinG = nichtNegativeZahl(entry.proteinG);
    entry.khG = nichtNegativeZahl(entry.khG);
    entry.fettG = nichtNegativeZahl(entry.fettG);
    entry.kcal = nichtNegativeZahl(entry.kcal);
    if ("menge" in entry) entry.menge = nichtNegativeZahl(entry.menge);
    if (entry.quelle !== "plan" && entry.quelle !== "frei") entry.quelle = "frei";
  }
}

/**
 * Fehlende oder falsch typisierte Sub-Keys in-place auffüllen.
 *
 * Vorhandene unbekannte Felder und Legacy-Felder bleiben erhalten. Neue
 * kanonische Felder werden deterministisch ergänzt; wiederholte Aufrufe ändern
 * das Ergebnis nicht weiter.
 */
export function vervollstaendigeFitnessInPlace(roh: Partial<FitnessState> | unknown): FitnessState {
  if (!istObjekt(roh)) return createDefaultFitness();

  const f = roh;
  const defaults = createDefaultFitness() as unknown as Record<string, unknown>;
  for (const [key, soll] of Object.entries(defaults)) {
    const wert = f[key];
    if (Array.isArray(soll)) {
      if (!Array.isArray(wert)) f[key] = soll;
    } else if (istObjekt(soll)) {
      if (!istObjekt(wert)) f[key] = soll;
    } else if (wert === undefined) {
      f[key] = soll;
    }
  }

  const settings = f.settings as Record<string, unknown>;
  if (settings.einheitGewicht !== "kg" && settings.einheitGewicht !== "lb") {
    settings.einheitGewicht = "kg";
  }
  if (settings.einheitVolumen !== "ml" && settings.einheitVolumen !== "oz") {
    settings.einheitVolumen = "ml";
  }
  if (typeof settings.kalenderAuto !== "boolean") settings.kalenderAuto = false;
  if ("kiFreigabe" in settings && typeof settings.kiFreigabe !== "boolean") {
    settings.kiFreigabe = false;
  }

  filtereEntityArraysInPlace(f);
  normalisiereCompletionLogs(f);
  normalisiereImportJobs(f);
  normalisiereNutritionGoals(f);
  normalisiereMealEntries(f);
  normalisiereBodyMeasurements(f);

  if (
    typeof f.version !== "number"
    || !Number.isFinite(f.version)
    || !Number.isInteger(f.version)
    || f.version < FITNESS_STATE_VERSION
  ) {
    f.version = FITNESS_STATE_VERSION;
  }

  return f as unknown as FitnessState;
}

/**
 * Defensiver Restore-Sanitizer. Er klont zuerst tief und verändert die
 * Eingabe deshalb nie. Die Funktion ist synchron, deterministisch und wirft
 * für JSON-nahe Eingaben nicht.
 */
export function sanitizeFitnessState(roh: unknown): FitnessState {
  if (!istObjekt(roh)) return createDefaultFitness();
  return vervollstaendigeFitnessInPlace(kloneFitnessDaten(roh));
}

/** Aktives Ernährungsziel anhand der kanonischen ID, mit Legacy-Fallback. */
export function aktivesZiel(f: FitnessState): NutritionGoal {
  if (!istObjekt(f)) return seedGoal();
  const roh = f as unknown as Record<string, unknown>;
  const goals = Array.isArray(roh.nutritionGoals)
    ? roh.nutritionGoals.filter(istObjekt)
    : [];
  const id = bestimmeAktiveZielId(roh);
  const gefunden = goals.find((goal) => goal.id === id)
    ?? goals.find((goal) => istNichtLeererString(goal.id));
  if (!gefunden) return seedGoal();

  const kopie = kloneFitnessDaten(gefunden);
  normalisiereNutritionGoalFelder(kopie, 0, new Set());
  kopie.aktiv = true;
  return kopie as unknown as NutritionGoal;
}
