import type { DB } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../../database/redOsState";
import type { FitnessState } from "../models/fitness";
import {
  aktivesZiel,
  createDefaultFitness,
  FITNESS_STATE_VERSION,
  kloneFitnessDaten,
  sanitizeFitnessState,
  SEED_GOAL_ID,
  vervollstaendigeFitnessInPlace,
} from "../persistence/sanitizeFitnessState";

/* ============================================================
 * 🏋️ FitnessState — DB-spezifischer Zugriff auf redOs.fitness.
 *
 * Die pure Defaults-/Healing-/Sanitizer-Logik liegt absichtlich unter
 * persistence/, damit der zentrale Store sie ohne Zod und ohne Rückimport
 * dieses DB-Adapters laden kann.
 * ============================================================ */

export {
  aktivesZiel,
  createDefaultFitness,
  FITNESS_STATE_VERSION,
  sanitizeFitnessState,
  SEED_GOAL_ID,
  vervollstaendigeFitnessInPlace,
};

/**
 * Fitness-Zustand in einem Mutator sicherstellen (selbstheilend, in-place).
 * Schreiben immer hierüber — niemals über leseFitness().
 */
export function fitnessState(db: DB): FitnessState {
  const r = ros(db);
  const geheilt = vervollstaendigeFitnessInPlace(r.fitness);
  if (r.fitness !== geheilt) r.fitness = geheilt;
  return geheilt;
}

/**
 * Fitness-Zustand nur lesen, ohne die DB zu verändern.
 *
 * Der komplette Teilbaum wird tief geklont. Damit können auch Array-Methoden
 * und Änderungen an verschachtelten Entitäten niemals den Live-Store umgehen.
 */
export function leseFitness(db: DB): FitnessState {
  const f = leseRedOs(db).fitness;
  if (!f) return createDefaultFitness();
  return vervollstaendigeFitnessInPlace(kloneFitnessDaten(f));
}
