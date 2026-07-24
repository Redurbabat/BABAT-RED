import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import {
  addGewicht,
  deleteGewicht,
  setGewichtZiel,
  addWasser,
  addSchlaf,
  addBlutdruck,
  setSchritte,
  schritteHeute,
  calcBMI,
} from "../../gesundheit/services/GesundheitService";

/* ============================================================
 * 🔌 FitnessGesundheitAdapter — Adapter statt Duplikat (DATA-MODEL §4).
 *
 * Gewicht/Wasser/Schlaf/Blutdruck/Schritte/Größe/BMI bleiben QUELLE DER
 * WAHRHEIT in db.gesundheit. RED Fitness legt KEINE Parallelquelle an,
 * sondern schreibt über die bestehenden GesundheitService-Mutatoren und
 * liest über die Helfer hier. So bleibt die Health-App die eine Wahrheit.
 * ============================================================ */

// --- Schreiben: bestehende Mutator-Fabriken 1:1 weiterreichen (kein Doppel) ---
export const gewichtEintragen = addGewicht;
export const gewichtLoeschen = deleteGewicht;
export const zielgewichtSetzen = setGewichtZiel;
export const wasserTrinken = addWasser;
export const schlafEintragen = addSchlaf;
export const blutdruckEintragen = addBlutdruck;
export const schritteSetzen = setSchritte;

// --- Lesen: dünne Sichten auf db.gesundheit ---

/** Gewichtsverlauf, nach Datum aufsteigend sortiert (Kopie, mutationssicher). */
export function gewichtVerlauf(db: DB): { id: string; date: string; kg: number }[] {
  return [...(db.gesundheit?.gewicht ?? [])].sort((a, b) => a.date.localeCompare(b.date));
}

/** Zuletzt erfasstes Gewicht in kg (null, wenn keins vorhanden). */
export function letztesGewicht(db: DB): number | null {
  const v = gewichtVerlauf(db);
  return v.length ? v[v.length - 1].kg : null;
}

/** Gleitender Mittelwert der letzten `tage` Gewichtseinträge (null wenn leer). */
export function gewichtSchnitt(db: DB, tage: number): number | null {
  const v = gewichtVerlauf(db);
  if (!v.length) return null;
  const letzte = v.slice(-Math.max(1, tage));
  return letzte.reduce((s, e) => s + e.kg, 0) / letzte.length;
}

/** Wasseraufnahme heute in ml (Tages-Summe; db.gesundheit.wasser hat kein id). */
export function wasserHeuteMl(db: DB): number {
  const heute = iso(new Date());
  return (db.gesundheit?.wasser ?? [])
    .filter((w) => w.date === heute)
    .reduce((s, w) => s + w.ml, 0);
}

/** Schritte heute (Upsert 1/Tag) — delegiert an GesundheitService. */
export function schritteHeuteWert(db: DB): number {
  return schritteHeute(db);
}

/** BMI aus Körpergröße (db.gesundheit.groesse) + letztem Gewicht. */
export function bmiAktuell(db: DB): { bmi: number; kategorie: string } | null {
  const kg = letztesGewicht(db);
  const groesse = db.gesundheit?.groesse;
  if (!kg || !groesse) return null;
  return calcBMI(groesse, kg);
}

/** Zielgewicht (db.gesundheit.gewichtZiel). */
export function zielgewicht(db: DB): number | null {
  return db.gesundheit?.gewichtZiel ?? null;
}
