import type { EntityBase } from "../../core/entity";
import type { PrivacyClass } from "../../privacy/privacy";

export type HealthMetricKind =
  | "weight"
  | "water"
  | "sleep"
  | "bloodPressure"
  | "steps"
  | "bodyFat";

export interface HealthMetricRecord extends EntityBase {
  kind: HealthMetricKind;
  measuredAt: string;
  value: number;
  unit: string;
  secondaryValue?: number;
  metadata?: Record<string, unknown>;
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface WorkoutRecord extends EntityBase {
  title: string;
  startedAt: string;
  completedAt?: string;
  planId?: string;
  legacySessionId?: string;
  privacyClass: PrivacyClass;
}

export interface WorkoutExerciseRecord extends EntityBase {
  workoutId: string;
  exerciseId: string;
  position: number;
}

export interface WorkoutSetRecord extends EntityBase {
  workoutId: string;
  exerciseId: string;
  position: number;
  weightKg: number;
  repetitions: number;
  durationSeconds?: number;
  completedAt: string;
  legacyId?: string;
}

export interface FoodRecord extends EntityBase {
  name: string;
  caloriesPer100g?: number;
  proteinPer100g?: number;
  carbsPer100g?: number;
  fatPer100g?: number;
}

export interface MealRecord extends EntityBase {
  title: string;
  eatenAt: string;
  privacyClass: PrivacyClass;
}

export interface MealEntryRecord extends EntityBase {
  mealId: string;
  foodId: string;
  grams: number;
}
