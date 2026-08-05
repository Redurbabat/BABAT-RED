import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import type { FitnessState, MealEntry, MakroSumme } from "../models/fitness";
import { fitnessState } from "./FitnessState";
import { makroSumme, kcalAus } from "../calculations/FitnessMakroService";

/* ============================================================
 * 🍴 FitnessVerzehrService — Verzehr-Log (Phase 3): was wurde WIRKLICH
 * gegessen. Speist die Ist-vs-Soll-Makrobalance der Heute-Ansicht.
 *
 * Geplante Mahlzeiten (aus ErnaehrungService.tagFuer → Zyklustag.mahlzeiten)
 * werden per Klick als „gegessen" abgehakt: ein MealEntry mit STABILER Id
 * `verzehr_<datum>_<code>` → idempotent (kein Doppel), erneutes Klicken
 * entfernt den Eintrag wieder. Freie Einträge bekommen eine uid()-Id.
 * Alles liegt in db.redOs.fitness.mealEntries (Writes über fitnessState/ros).
 * ============================================================ */

/** Minimal-Form einer Plan-Mahlzeit (strukturell kompatibel zu ernaehrung `Mahlzeit`). */
export interface PlanMahlzeit {
  code: string;
  position: string;
  name: string;
  protein: number;
  kh: number;
  fett: number;
  kcal: number;
}

/** Stabile Verzehr-Id einer geplanten Mahlzeit (dedup + Toggle). */
export function verzehrId(datum: string, code: string, position = ""): string {
  const slug = (code || position || "x").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `verzehr_${datum}_${slug}`;
}

/** Verzehr-Einträge eines Tages. */
export function verzehrDesTages(f: FitnessState, datum: string): MealEntry[] {
  return f.mealEntries.filter((e) => e.date === datum);
}

/** Ist-Makros eines Tages (exakt, kcal kanonisch). */
export function makroDesTages(f: FitnessState, datum: string): MakroSumme {
  return makroSumme(verzehrDesTages(f, datum));
}

/** Ist eine geplante Mahlzeit heute als gegessen markiert? */
export function istGeloggt(f: FitnessState, datum: string, code: string, position = ""): boolean {
  const id = verzehrId(datum, code, position);
  return f.mealEntries.some((e) => e.id === id);
}

function jetztIso(jetzt?: string): string {
  return jetzt ?? new Date().toISOString();
}

/** Geplante Mahlzeit als gegessen an-/abwählen (idempotent, Toggle). Mutator. */
export function toggleGeplanteMahlzeit(datum: string, m: PlanMahlzeit, jetzt?: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    const id = verzehrId(datum, m.code, m.position);
    const idx = f.mealEntries.findIndex((e) => e.id === id);
    if (idx >= 0) {
      f.mealEntries.splice(idx, 1); // erneutes Klicken = wieder abwählen
      return;
    }
    const ts = jetztIso(jetzt);
    const entry: MealEntry = {
      id,
      createdAt: ts,
      updatedAt: ts,
      sourceType: "manual",
      sourceReference: `plan:${m.code || m.position}`,
      date: datum,
      mealSlotId: id,
      proteinG: m.protein,
      khG: m.kh,
      fettG: m.fett,
      kcal: m.kcal,
      quelle: "plan",
    };
    f.mealEntries.push(entry);
  };
}

/** Freien Verzehr-Eintrag hinzufügen (kcal kanonisch, falls nicht angegeben). Mutator. */
export function logFreieMahlzeit(
  datum: string,
  eingabe: { name?: string; proteinG: number; khG: number; fettG: number; kcal?: number },
  jetzt?: string,
) {
  return (db: DB) => {
    const f = fitnessState(db);
    const ts = jetztIso(jetzt);
    const kcal = eingabe.kcal ?? kcalAus(eingabe.proteinG, eingabe.khG, eingabe.fettG);
    f.mealEntries.push({
      id: `verzehr_frei_${uid()}`,
      createdAt: ts,
      updatedAt: ts,
      sourceType: "manual",
      sourceReference: eingabe.name ? `frei:${eingabe.name}` : undefined,
      date: datum,
      proteinG: eingabe.proteinG,
      khG: eingabe.khG,
      fettG: eingabe.fettG,
      kcal,
      quelle: "frei",
    });
  };
}

/** Einen Verzehr-Eintrag per Id entfernen. Mutator. */
export function entferneVerzehr(id: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    f.mealEntries = f.mealEntries.filter((e) => e.id !== id);
  };
}
