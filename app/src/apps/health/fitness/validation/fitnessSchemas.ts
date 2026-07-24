import { z } from "zod";
import type { FitnessState } from "../models/fitness";
import { createDefaultFitness, vervollstaendigeFitnessInPlace } from "../services/FitnessState";

/* ============================================================
 * ✅ fitnessSchemas — Zod-Validierung NUR an den Rändern (DATA-MODEL §3).
 *
 * (1) Import (CSV/xlsx-Asset): jede Zeile gegen ein Input-Schema; ungültige
 *     Zeilen → Warnung, gültige werden übernommen (Teil-Import).
 * (2) Restore (Backup/Cloud): sanitizeFitnessState heilt defensiv statt zu
 *     werfen (Muster heileListen) — nie eine weiße Seite.
 * Nicht im Hot-Path validieren.
 * ============================================================ */

const nichtNeg = z.number().finite().nonnegative();

/** ISO-Datum "YYYY-MM-DD" MIT Kalenderprüfung (Format allein ließe 2026-13-45 durch). */
const zIsoDatum = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((s) => {
    const [y, m, d] = s.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }, { message: "kein gültiges Kalenderdatum" });

/** Import-Schema: Ernährungsziel. */
export const zNutritionGoalInput = z.object({
  name: z.string().min(1),
  kcal: nichtNeg,
  proteinG: nichtNeg,
  fettG: nichtNeg,
  khG: nichtNeg,
  fettMinG: nichtNeg.optional(),
  fettMaxG: nichtNeg.optional(),
  wasserZielMl: nichtNeg.default(2000),
});

/** Import-Schema: Zutat mit Nährwerten je 100 g/ml. */
export const zIngredientInput = z.object({
  name: z.string().min(1),
  proteinPro100: nichtNeg,
  khPro100: nichtNeg,
  fettPro100: nichtNeg,
  kcalPro100: nichtNeg.optional(),
  standardEinheit: z.string().min(1).default("g"),
  preisRappenProEinheit: z.number().int().nonnegative().optional(),
});

/** Import-Schema: Rezept (aggregierte Makros). */
export const zRecipeInput = z.object({
  name: z.string().min(1),
  kategorie: z.string().default(""),
  zubereitung: z.string().default(""),
  portionen: z.number().finite().positive().default(1),
  proteinG: nichtNeg,
  khG: nichtNeg,
  fettG: nichtNeg,
  kcal: nichtNeg.optional(),
});

/** Import-Schema: Verzehr-Eintrag. */
export const zMealEntryInput = z.object({
  date: zIsoDatum,
  proteinG: nichtNeg,
  khG: nichtNeg,
  fettG: nichtNeg,
  kcal: nichtNeg.optional(),
  quelle: z.enum(["plan", "frei"]).default("frei"),
});

export type NutritionGoalInput = z.infer<typeof zNutritionGoalInput>;
export type IngredientInput = z.infer<typeof zIngredientInput>;
export type RecipeInput = z.infer<typeof zRecipeInput>;
export type MealEntryInput = z.infer<typeof zMealEntryInput>;

/** Ergebnis eines Zeilen-Parse (für Teil-Import + Warnungen). */
export interface ZeilenParse<T> {
  ok: boolean;
  wert?: T;
  fehler?: string;
}

/** Eine Zeile gegen ein Schema prüfen; nie werfen. */
export function parseZeile<T>(schema: z.ZodType<T>, roh: unknown): ZeilenParse<T> {
  const r = schema.safeParse(roh);
  if (r.success) return { ok: true, wert: r.data };
  const erst = r.error.issues[0];
  return { ok: false, fehler: erst ? `${erst.path.join(".") || "?"}: ${erst.message}` : "ungültig" };
}

/** Defensiver Restore-Sanitizer: liefert IMMER einen gültigen FitnessState.
 * Falsch typisierte Array-/Objekt-Felder werden auf Default geheilt, danach
 * werden fehlende Felder ergänzt (vervollstaendigeFitnessInPlace). Wirft nie. */
export function sanitizeFitnessState(roh: unknown): FitnessState {
  if (!roh || typeof roh !== "object") return createDefaultFitness();
  const d = createDefaultFitness();
  const src = roh as Record<string, unknown>;
  // Basis = alle vorhandenen Felder (bewahrt gültige OPTIONALE Top-Level-Felder
  // wie seededPlanId, die nicht in createDefaultFitness() stehen); die bekannten
  // Array-/Objekt-Felder werden anschließend typ-geheilt.
  const out: Record<string, unknown> = { ...src };
  for (const k of Object.keys(d) as (keyof FitnessState)[]) {
    const soll = d[k];
    const wert = src[k];
    if (Array.isArray(soll)) {
      out[k] = Array.isArray(wert) ? wert : soll;
    } else if (soll && typeof soll === "object") {
      out[k] = wert && typeof wert === "object" ? wert : soll;
    } else {
      out[k] = wert === undefined ? soll : wert;
    }
  }
  return vervollstaendigeFitnessInPlace(out as Partial<FitnessState>);
}
