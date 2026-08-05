/* ============================================================
 * 🏋️ RED Fitness — öffentliche Phase-1-Schnittstelle (Datenmodell + Logik).
 * UI/Views folgen in Phase 2+. Bis dahin exportiert das Modul nur reine
 * Typen, Zustand-Helfer, Adapter und Berechnungen.
 * ============================================================ */

export * from "./models/fitness";
export {
  fitnessState,
  leseFitness,
  createDefaultFitness,
  vervollstaendigeFitnessInPlace,
  aktivesZiel,
  FITNESS_STATE_VERSION,
  SEED_GOAL_ID,
} from "./services/FitnessState";
export * as FitnessAdapter from "./services/FitnessGesundheitAdapter";
export * as FitnessVerzehr from "./services/FitnessVerzehrService";
export * as FitnessRezeptImport from "./services/FitnessRezeptImport";
export * as FitnessVorrat from "./services/FitnessVorratService";
export * as FitnessEinkauf from "./services/FitnessEinkaufService";
export * as FitnessMealPrep from "./services/FitnessMealPrepService";
export * as FitnessFortschritt from "./services/FitnessFortschrittService";
export * as FitnessTraining from "./services/FitnessTrainingService";
export { SMV_REZEPTE, SMV_QUELLE, type FitnessKatalogRezept } from "./data/fitnessRezepte";
export * as FitnessMakro from "./calculations/FitnessMakroService";
export * as FitnessMengen from "./calculations/FitnessMengenService";
export {
  zNutritionGoalInput,
  zIngredientInput,
  zRecipeInput,
  zMealEntryInput,
  zMealCompletionStatus,
  zMealCompletionLogPersisted,
  zPantryReservationPersisted,
  zFitnessSavedViewPersisted,
  zFitnessImportQuelle,
  zFitnessImportStatus,
  zFitnessImportJobPersisted,
  zFitnessStateEnvelope,
  parseZeile,
  sanitizeFitnessState,
} from "./validation/fitnessSchemas";
