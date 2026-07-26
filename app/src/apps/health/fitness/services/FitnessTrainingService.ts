import type { DB, KalenderEvent } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import type { FitnessState } from "../models/fitness";
import { leseGymLogs, bestwert } from "../../gym/services/GymService";
import { GYM_UEBUNGEN, epley1RM } from "../../gym/data/uebungen";
import { planUebungIds, TRAININGSPLAENE, type Trainingsplan } from "../../gym/data/trainingsplaene";
import { aktivesZiel } from "./FitnessState";
import { makroDesTages } from "./FitnessVerzehrService";
import { tageZurueck } from "./FitnessFortschrittService";

/* ============================================================
 * 💪 FitnessTrainingService — Trainings-Übersicht (Phase 8).
 *
 * KEIN Zweitsystem: Logs = db.redOs.gym.logs (GymService), Übungen/Pläne =
 * Gym-Kataloge, 1RM = epley1RM. Hier nur REINE Ableitungen (nächste Einheit,
 * Wochen-Zahlen, Rekorde, Protein-an-Trainingstagen) + Kalender-Brücke
 * (je gewähltem Wochentag EIN weekly-Event `fitness_training_<datum>`,
 * Dedup über den Wochentag aus der Id — Muster FitnessMealPrepService,
 * bewusst NICHT in SYNTH_PREFIXES → bleibt editier-/löschbar).
 * ============================================================ */

export const TRAINING_EVENT_PREFIX = "fitness_training_";
const KAT_NAME = "🏋️ Training";
const KAT_COLOR = "#dd7f6e";
export const WOCHENTAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const WOCHENTAG_LANG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

function wochentagVon(datum: string): number {
  const [y, m, d] = datum.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1).getDay();
}

export function uebungName(uebungId: string): string {
  const u = GYM_UEBUNGEN.find((x) => x.id === uebungId);
  return u ? `${u.emoji} ${u.name}` : uebungId;
}

// ---- Nächste Einheit (Rotation über die Gym-Pläne) ------------------------

export interface LetztesTraining { datum: string; vorTagen: number; }

/** Letzter Trainingstag + Abstand in Tagen (null ohne Logs). */
export function zuletztTrainiert(db: DB, refHeute?: string): LetztesTraining | null {
  const logs = leseGymLogs(db);
  if (!logs.length) return null;
  const letzter = logs.reduce((max, l) => (l.datum > max ? l.datum : max), logs[0].datum);
  const heute = refHeute ?? iso(new Date());
  const diff = Math.round(
    (new Date(heute).getTime() - new Date(letzter).getTime()) / 86_400_000,
  );
  return { datum: letzter, vorTagen: Math.max(0, diff) };
}

/** Vorschlag für die nächste Einheit: der Plan NACH dem zuletzt trainierten
 * (Rotation über TRAININGSPLAENE; ohne Logs der erste Plan). Rein. */
export function planVorschlag(db: DB): Trainingsplan {
  const logs = leseGymLogs(db);
  if (!logs.length || !TRAININGSPLAENE.length) return TRAININGSPLAENE[0];
  const letzterTag = logs.reduce((max, l) => (l.datum > max ? l.datum : max), logs[0].datum);
  const amTag = new Set(logs.filter((l) => l.datum === letzterTag).map((l) => l.uebungId));
  // Plan mit den meisten Treffern am letzten Trainingstag = zuletzt absolviert.
  // Bei Gleichstand gewinnt der SPÄTERE Plan (>=): nach einer Push+Pull-
  // Doppeleinheit ist die nächste Einheit Legs, nicht das eben Trainierte.
  let besterIdx = -1;
  let beste = 0;
  TRAININGSPLAENE.forEach((p, i) => {
    const treffer = planUebungIds(p).filter((u) => amTag.has(u)).length;
    if (treffer > 0 && treffer >= beste) { beste = treffer; besterIdx = i; }
  });
  return TRAININGSPLAENE[(besterIdx + 1) % TRAININGSPLAENE.length] ?? TRAININGSPLAENE[0];
}

// ---- Persönliche Rekorde ---------------------------------------------------

export interface Rekord {
  uebungId: string;
  name: string;
  gewicht: number;
  wdh: number;
  datum: string;
  einRm: number;
}

/** Top-Rekorde über alle geloggten Übungen (sortiert nach ≈1RM, Körpergewichts-Logs nach Wdh).
 * ⚠️ Für Körpergewichts-Übungen (gewicht 0) ist GymService.bestwert blind
 * (Epley-Score aller Logs = 0 → liefert nur den neuesten) — hier zählt
 * stattdessen der Log mit den meisten Wiederholungen. */
export function persoenlicheRekorde(db: DB, topN = 5): Rekord[] {
  const logs = leseGymLogs(db);
  const geloggt = [...new Set(logs.map((l) => l.uebungId))];
  const rekorde: Rekord[] = [];
  for (const id of geloggt) {
    const eigene = logs.filter((l) => l.uebungId === id);
    const nurKoerper = eigene.every((l) => l.gewicht <= 0);
    const best = nurKoerper
      ? eigene.reduce((max, l) => (l.wdh > max.wdh ? l : max))
      : bestwert(db, id);
    if (!best) continue;
    rekorde.push({
      uebungId: id, name: uebungName(id),
      gewicht: best.gewicht, wdh: best.wdh, datum: best.datum,
      einRm: best.gewicht > 0 ? epley1RM(best.gewicht, best.wdh) : 0,
    });
  }
  return rekorde.sort((a, b) => b.einRm - a.einRm || b.wdh - a.wdh).slice(0, topN);
}

// ---- Training ↔ Ernährung (reine Ableitung) --------------------------------

export interface TrainingsTagHinweis {
  istTrainingstag: boolean;
  proteinIst: number;
  proteinZiel: number;
  kcalIst: number;
  kcalZiel: number;
}

/** Heutiger Trainings-/Makro-Stand: an Trainingstagen zählt das Protein-Ziel doppelt so sichtbar. */
export function trainingsTagHinweis(db: DB, f: FitnessState, refHeute?: string): TrainingsTagHinweis | null {
  const ziel = aktivesZiel(f);
  if (!ziel) return null;
  const heute = refHeute ?? iso(new Date());
  const makro = makroDesTages(f, heute);
  return {
    istTrainingstag: leseGymLogs(db).some((l) => l.datum === heute),
    proteinIst: Math.round(makro.proteinG),
    proteinZiel: ziel.proteinG,
    kcalIst: Math.round(makro.kcal),
    kcalZiel: ziel.kcal,
  };
}

// ---- Kalender-Brücke (feste Trainingstage als weekly-Events) ---------------

function ensureKat(db: DB): string {
  let k = db.kategorien.find((c) => c.name === KAT_NAME);
  if (!k) { k = { id: uid(), name: KAT_NAME, color: KAT_COLOR }; db.kategorien.push(k); }
  return k.id;
}

/** Wochentag eines Trainings-Events aus dem Datum in der stabilen Id
 * (übersteht Nutzer-Verschiebungen — Muster FitnessMealPrepService). */
function trainingEventWochentag(e: KalenderEvent): number {
  const idDatum = e.id.slice(TRAINING_EVENT_PREFIX.length);
  return wochentagVon(/^\d{4}-\d{2}-\d{2}$/.test(idDatum) ? idDatum : e.date);
}

/** Bereits als Trainingstag belegte Wochentage (0=So … 6=Sa). */
export function belegteTrainingstage(db: DB): Set<number> {
  return new Set(
    db.kalender.filter((e) => e.id.startsWith(TRAINING_EVENT_PREFIX)).map(trainingEventWochentag),
  );
}

/** Nächstes Vorkommen eines Wochentags ab `ab` (heute zählt mit). */
export function naechsterWochentag(wd: number, ab: string): string {
  const diff = ((wd - wochentagVon(ab)) % 7 + 7) % 7;
  return tageZurueck(-diff, ab);
}

/** Für jeden gewählten, noch freien Wochentag EIN wöchentliches Trainings-Event
 * anlegen (ohne Enddatum — Training ist unbefristet). Mutator. */
export function trainingInKalender(wochentage: number[], ab: string) {
  return (db: DB) => {
    const belegt = belegteTrainingstage(db);
    const neu = [...new Set(wochentage)].filter((wd) => wd >= 0 && wd <= 6 && !belegt.has(wd));
    if (!neu.length) return;
    const katId = ensureKat(db);
    for (const wd of neu) {
      const datum = naechsterWochentag(wd, ab);
      const ev: KalenderEvent = {
        id: `${TRAINING_EVENT_PREFIX}${datum}`,
        title: `🏋️ Training (${WOCHENTAG_LANG[wd]})`,
        date: datum, endDate: "", time: "", endTime: "",
        ort: "", catId: katId, recur: "weekly", recurUntil: "",
        note: "Fester Trainingstag aus RED Fitness. Einheit im RED Gym loggen.",
      };
      db.kalender.push(ev);
    }
  };
}

/** Ist im Kalender ein (persistierter) Kategorie-Teilfilter aktiv? Dann sind
 * frisch angelegte Kategorien dort zunächst ausgeblendet — der Toast weist
 * darauf hin (IMPLEMENTATION-PLAN, calendar-Audit Punkt 4). */
export function kalenderFilterAktiv(): boolean {
  try {
    const roh = localStorage.getItem("redOs.calendarCategoryFilter");
    if (!roh) return false;
    const parsed = JSON.parse(roh);
    return Array.isArray(parsed) && parsed.length > 0;
  } catch {
    return false;
  }
}

/** Trainings-Event eines Wochentags wieder entfernen. Mutator. */
export function trainingAusKalender(wd: number) {
  return (db: DB) => {
    db.kalender = db.kalender.filter(
      (e) => !(e.id.startsWith(TRAINING_EVENT_PREFIX) && trainingEventWochentag(e) === wd),
    );
  };
}
