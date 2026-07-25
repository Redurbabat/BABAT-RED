import type { DB, KalenderEvent } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import type { FitnessState, MealPrepSession, MealPrepTask } from "../models/fitness";
import { MEAL_PREP, PLAN_META, type MealPrepZeile } from "../../ernaehrung/data/ernaehrungsplan";
import { zyklusTag, imPlan, plusTage } from "../../ernaehrung/services/ErnaehrungService";
import { fitnessState } from "./FitnessState";

/* ============================================================
 * 🧑‍🍳 FitnessMealPrepService — Meal-Prep-Sessions (Phase 6).
 *
 * Aus den MEAL_PREP-Zeilen des Ernährungsplans werden startbare Sessions
 * mit Aufgaben-Checkliste (mealPrepSessions/-Tasks in db.redOs.fitness).
 *
 * ⚠️ Zeilen-Zuordnung über die ZYKLUSTAGE, nicht über das Wochentag-Label:
 * Der Plan startet am 23.07.2026 (DONNERSTAG = Zyklustag 1), dadurch sind
 * die „Sonntag/Mittwoch"-Labels der Excel-Zeilen gegen die realen Wochentage
 * verschoben. Ein Prep am Tag X kocht für die Folgetage — maßgeblich ist
 * also die Zeile, deren Zyklustage-Spanne den Tag X+1 enthält; fuerTage
 * sind genau die Folgetage innerhalb dieser Spanne (lückenlos, ohne Doppel).
 *
 * Kalender-Brücke: EIN wiederkehrendes Event je Prep-Wochentag (So + Mi,
 * recur "weekly", stabile Id `fitness_prep_<datum>` — Dedup über den
 * Wochentag des Datums IN DER ID (übersteht Nutzer-Verschiebungen);
 * Muster ErnaehrungBridge.mahlzeitenInKalender, bewusst NICHT in
 * SYNTH_PREFIXES → bleibt normal editier-/löschbar). Alles ist auf den
 * Plan-Zeitraum (PLAN_META.start–ende) begrenzt — keine Geister-Events
 * nach Plan-Ende (recurUntil läge sonst vor dem Event-Datum).
 * ============================================================ */

const WOCHENTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const KAT_NAME = "🍽 Ernährung";
const KAT_COLOR = "#dd7f6e";
export const PREP_EVENT_PREFIX = "fitness_prep_";

function wochentagVon(datum: string): number {
  const [y, m, d] = datum.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1).getDay();
}

/** Zyklustage-Spanne einer Zeile („Zyklustage 1–4" → [1,4]; „Täglich" → null). */
function spanneVon(zeile: MealPrepZeile): [number, number] | null {
  const m = zeile.fuerTage.match(/(\d+)\s*[–-]\s*(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/** Meal-Prep-Zeile für ein Datum: nur an So (0) / Mi (3) im Plan-Zeitraum.
 * Gewählt wird die Zeile, deren Zyklustage-Spanne den FOLGETAG enthält —
 * das ist das Essen, das an diesem Prep-Tag tatsächlich vorgekocht wird. */
export function prepZeileFuer(datum: string): MealPrepZeile | null {
  if (!imPlan(datum)) return null;
  const wd = wochentagVon(datum);
  if (wd !== 0 && wd !== 3) return null;
  const zt = zyklusTag(plusTage(datum, 1));
  return MEAL_PREP.find((p) => {
    const s = spanneVon(p);
    return !!s && zt >= s[0] && zt <= s[1];
  }) ?? null;
}

export interface PrepTag { datum: string; zeile: MealPrepZeile; }

/** Nächster Prep-Tag ab `ab` (heute zählt mit; null nach Plan-Ende). */
export function naechsterPrepTag(ab: string): PrepTag | null {
  for (let i = 0; i <= 7; i++) {
    const datum = plusTage(ab, i);
    const zeile = prepZeileFuer(datum);
    if (zeile) return { datum, zeile };
  }
  return null;
}

/** Die Folgetage, für die ein Prep am `datum` kocht: ab datum+1, solange der
 * Zyklustag in der Zeilen-Spanne liegt und der Tag im Plan-Zeitraum ist. */
export function fuerTageAus(datum: string, zeile: MealPrepZeile): string[] {
  const s = spanneVon(zeile);
  if (!s) return [];
  const out: string[] = [];
  for (let i = 1; i <= 5; i++) {
    const tag = plusTage(datum, i);
    const zt = zyklusTag(tag);
    if (zt < s[0] || zt > s[1] || !imPlan(tag)) break;
    out.push(tag);
  }
  return out;
}

/** Checklisten-Texte aus einer Prep-Zeile (deterministisch, „—" wird übersprungen). */
export function aufgabenAus(zeile: MealPrepZeile): string[] {
  const out: string[] = [];
  if (zeile.kohlenhydrat && zeile.kohlenhydrat !== "—") out.push(`🍚 KH: ${zeile.kohlenhydrat}`);
  if (zeile.protein && zeile.protein !== "—") out.push(`🍗 Protein: ${zeile.protein}`);
  if (zeile.gemuese && zeile.gemuese !== "—") out.push(`🥦 Gemüse/Obst: ${zeile.gemuese}`);
  for (const satz of zeile.ablauf.split(/\.\s+/)) {
    const t = satz.trim().replace(/\.$/, "");
    if (t) out.push(`📋 ${t}.`);
  }
  return out;
}

/** Ehrliches Session-Label: realer Wochentag + tatsächlich gekochte Zyklustage
 * (die Excel-Wochentag-Labels der Zeilen passen nicht zum Donnerstag-Anker). */
export function sessionLabel(datum: string, zeile: MealPrepZeile): string {
  return `${WOCHENTAG[wochentagVon(datum)]} · ${zeile.fuerTage}`;
}

export function sessionIdFuer(datum: string): string { return `prep_${datum}`; }

export function sessionFuer(f: FitnessState, datum: string): MealPrepSession | undefined {
  return f.mealPrepSessions.find((s) => s.id === sessionIdFuer(datum));
}

/** Jüngste noch nicht abgeschlossene Session (für „gestern angefangen, heute fertig machen"). */
export function letzteOffeneSession(f: FitnessState): MealPrepSession | undefined {
  return [...f.mealPrepSessions]
    .filter((s) => !s.abgeschlossen)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function aufgabenVon(f: FitnessState, sessionId: string): MealPrepTask[] {
  return f.mealPrepTasks
    .filter((t) => t.sessionId === sessionId)
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
}

export interface PrepFortschritt { done: number; total: number; prozent: number; }

export function fortschritt(f: FitnessState, sessionId: string): PrepFortschritt {
  const tasks = aufgabenVon(f, sessionId);
  const done = tasks.filter((t) => t.done).length;
  return { done, total: tasks.length, prozent: tasks.length ? Math.round((done / tasks.length) * 100) : 0 };
}

/** Session für einen Prep-Tag starten (Session + Aufgaben; idempotent per stabiler Id). Mutator. */
export function starteSession(datum: string, jetzt?: string) {
  return (db: DB) => {
    const zeile = prepZeileFuer(datum);
    if (!zeile) return;
    const f = fitnessState(db);
    const id = sessionIdFuer(datum);
    if (f.mealPrepSessions.some((s) => s.id === id)) return;
    const ts = jetzt ?? new Date().toISOString();
    f.mealPrepSessions.push({
      id, createdAt: ts, updatedAt: ts, sourceType: "manual",
      date: datum, zeitpunkt: sessionLabel(datum, zeile),
      fuerTage: fuerTageAus(datum, zeile), abgeschlossen: false,
    });
    aufgabenAus(zeile).forEach((text, i) => {
      f.mealPrepTasks.push({ id: uid(), sessionId: id, text, done: false, sort: i });
    });
  };
}

/** Aufgabe abhaken/entharken; Session gilt als abgeschlossen, wenn alles erledigt ist. Mutator. */
export function toggleAufgabe(taskId: string, jetzt?: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    const task = f.mealPrepTasks.find((t) => t.id === taskId);
    if (!task) return;
    task.done = !task.done;
    const session = f.mealPrepSessions.find((s) => s.id === task.sessionId);
    if (session) {
      const alle = f.mealPrepTasks.filter((t) => t.sessionId === session.id);
      session.abgeschlossen = alle.length > 0 && alle.every((t) => t.done);
      session.updatedAt = jetzt ?? new Date().toISOString();
    }
  };
}

/** Session samt Aufgaben entfernen. Mutator. */
export function entferneSession(sessionId: string) {
  return (db: DB) => {
    const f = fitnessState(db);
    f.mealPrepSessions = f.mealPrepSessions.filter((s) => s.id !== sessionId);
    f.mealPrepTasks = f.mealPrepTasks.filter((t) => t.sessionId !== sessionId);
  };
}

// ---- Kalender-Brücke ----------------------------------------------------

function ensureKat(db: DB): string {
  let k = db.kategorien.find((c) => c.name === KAT_NAME);
  if (!k) { k = { id: uid(), name: KAT_NAME, color: KAT_COLOR }; db.kategorien.push(k); }
  return k.id;
}

/** Nächste Vorkommen der beiden Prep-Wochentage (So + Mi) ab `ab` (heute zählt
 * mit; nach Plan-Ende leer). */
export function kommendeSlots(ab: string): PrepTag[] {
  const out: PrepTag[] = [];
  const wds = new Set<number>();
  for (let i = 0; i <= 7 && wds.size < 2; i++) {
    const datum = plusTage(ab, i);
    const wd = wochentagVon(datum);
    if ((wd === 0 || wd === 3) && !wds.has(wd)) {
      const zeile = prepZeileFuer(datum);
      if (zeile) { out.push({ datum, zeile }); wds.add(wd); }
    }
  }
  return out;
}

/** Wochentag eines Prep-Events: aus dem Datum in der stabilen Id (nicht aus
 * e.date — der Nutzer darf das Event bewusst verschieben, der Slot bleibt belegt). */
function prepEventWochentag(e: KalenderEvent): number {
  const idDatum = e.id.slice(PREP_EVENT_PREFIX.length);
  return wochentagVon(/^\d{4}-\d{2}-\d{2}$/.test(idDatum) ? idDatum : e.date);
}

/** Prep-Slots, für deren Wochentag noch KEIN Prep-Event im Kalender steht. */
export function neuePrepSlots(db: DB, ab: string): PrepTag[] {
  const belegt = new Set(
    db.kalender.filter((e) => e.id.startsWith(PREP_EVENT_PREFIX)).map(prepEventWochentag),
  );
  return kommendeSlots(ab).filter((s) => !belegt.has(wochentagVon(s.datum)));
}

/** Je Prep-Wochentag (So/Mi) EIN wöchentlich wiederkehrendes Kalender-Event anlegen
 * (dedup über Id-Prefix + Wochentag; endet mit dem Plan). Mutator. */
export function prepInKalender(ab: string) {
  return (db: DB) => {
    const neu = neuePrepSlots(db, ab);
    if (!neu.length) return;
    const katId = ensureKat(db);
    for (const slot of neu) {
      const wd = WOCHENTAG[wochentagVon(slot.datum)];
      // Der Slot wiederholt sich wöchentlich → die Zeile alterniert 14-täglich;
      // beide Varianten (diese + nächste Woche) in die Notiz.
      const zeilen = [slot.zeile, prepZeileFuer(plusTage(slot.datum, 7))]
        .filter((z): z is MealPrepZeile => !!z)
        .filter((z, i, arr) => arr.findIndex((x) => x.fuerTage === z.fuerTage) === i);
      const note = zeilen
        .map((z) => `${z.fuerTage}:\nKH: ${z.kohlenhydrat}\nProtein: ${z.protein}\nGemüse/Obst: ${z.gemuese}\n${z.ablauf}`)
        .join("\n\n");
      const ev: KalenderEvent = {
        id: `${PREP_EVENT_PREFIX}${slot.datum}`,
        title: `🧑‍🍳 Meal Prep (${wd})`,
        date: slot.datum, endDate: "", time: "", endTime: "",
        ort: "", catId: katId, recur: "weekly", recurUntil: PLAN_META.ende, note,
      };
      db.kalender.push(ev);
    }
  };
}
