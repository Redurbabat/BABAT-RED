import { Rating, State, createEmptyCard, fsrs, generatorParameters, type Card as TsFsrsCard, type Grade } from "ts-fsrs";
import type { Flashcard } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

/* ============================================================
 * RED Recall — FSRS-Scheduler auf Basis von `ts-fsrs`.
 *
 * DEPENDENCIES-AUFTRAG 2026-07-10: Die frühere eigene FSRS-4.5-light-
 * Implementierung ist durch die offizielle Bibliothek `ts-fsrs` ersetzt
 * (wissenschaftlich optimierter Algorithmus, gepflegte Gewichte).
 * Öffentliche API und Feld-Namen sind UNVERÄNDERT — Migration ist
 * verlustfrei, weil fsrsS/fsrsD semantisch exakt stability/difficulty
 * sind (`zuFsrsKarte` unten; Vitest deckt 10 Beispielkarten ab).
 *
 * Weiter gilt: PARALLEL zur bestehenden SM-2-Engine (`sm2()` in
 * LernenService) — SM-2 bleibt komplett unangetastet, RED Recall
 * schreibt nur in die additiven Felder fsrsS/fsrsD/fsrsFaellig/fsrsWdh.
 * ============================================================ */

/** Bewertung wie im restlichen RED OS: 0 Nochmal · 1 Schwer · 2 Gut · 3 Einfach. */
export type RecallBewertung = 0 | 1 | 2 | 3;

const DECAY = -0.5;
const FACTOR = 19 / 81; // = 0.9^(1/DECAY) − 1  → Intervall ≈ S bei 90 % Retention
const S_MIN = 0.1;
const S_MAX = 3650; // 10 Jahre Deckel
const MASTERY_TAGE = 21; // ab dieser Stabilität gilt eine Karte als „gefestigt"

const clampD = (d: number) => Math.max(1, Math.min(10, d));
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const round2 = (x: number) => Math.round(x * 100) / 100;

/* Ohne Kurzzeit-Lernschritte (Tages-Queue statt Minuten) und ohne Fuzz —
 * RED Recall plant in ISO-Tagen und muss deterministisch/testbar bleiben. */
const ENGINE = fsrs(generatorParameters({ enable_fuzz: false, enable_short_term: false }));

const RATING: Record<RecallBewertung, Grade> = {
  0: Rating.Again, 1: Rating.Hard, 2: Rating.Good, 3: Rating.Easy,
};

/** Retrievability-Anzeige: Wahrscheinlichkeit, die Karte nach t Tagen noch zu
 * erinnern (FSRS-4.5-Kurve — als Anzeige-Helfer bewusst stabil gehalten). */
export function retrievability(elapsedTage: number, S: number): number {
  return Math.pow(1 + FACTOR * Math.max(0, elapsedTage) / Math.max(S_MIN, S), DECAY);
}

/** Migration (verlustfrei): gespeicherte Karte → ts-fsrs-Karte.
 * fsrsS/fsrsD SIND stability/difficulty; das letzte Review-Datum wird wie
 * bisher aus Fälligkeit − Stabilität hergeleitet (Intervall ≈ S bei 90 %). */
export function zuFsrsKarte(karte: Flashcard, heute = new Date()): TsFsrsCard {
  const leer = createEmptyCard(heute);
  if (karte.fsrsS === undefined || !karte.fsrsWdh) return leer;
  const due = karte.fsrsFaellig ? new Date(karte.fsrsFaellig) : heute;
  const last = new Date(due);
  last.setDate(last.getDate() - Math.max(1, Math.round(karte.fsrsS)));
  // Guard: das rekonstruierte letzte Review darf nie in der Zukunft liegen —
  // sonst wirft ts-fsrs beim erneuten Bewerten am selben Tag (negatives delta_t),
  // weil die Fälligkeit einer noch nicht fälligen Karte bereits in der Zukunft steht.
  if (last.getTime() > heute.getTime()) last.setTime(heute.getTime());
  return {
    ...leer,
    due,
    stability: Math.max(S_MIN, karte.fsrsS),
    difficulty: clampD(karte.fsrsD ?? 5),
    reps: karte.fsrsWdh,
    lapses: 0,
    state: State.Review,
    last_review: last,
    scheduled_days: Math.max(1, Math.round(karte.fsrsS)),
  };
}

/** Verstrichene Tage seit dem letzten FSRS-Review — aus Stabilität + Fälligkeit
 * abgeleitet (Intervall ≈ S), damit kein zusätzliches „letztes Datum" nötig ist. */
function elapsedFsrs(karte: Flashcard, heute: Date): number {
  if (!karte.fsrsFaellig || karte.fsrsS === undefined) return 0;
  const bisFaellig = Math.round((new Date(karte.fsrsFaellig).getTime() - heute.getTime()) / 86400000);
  return Math.max(0, karte.fsrsS - bisFaellig);
}

/** Effektive Stabilität einer Karte (FSRS, sonst SM-2-Intervall, sonst 0). */
export function effektiveStabilitaet(karte: Flashcard): number {
  if (karte.fsrsS !== undefined) return karte.fsrsS;
  if ((karte.srsWdh ?? 0) > 0 && karte.srsIntervall) return karte.srsIntervall;
  return 0;
}

/** Bewertet eine Karte und liefert die aktualisierten FSRS-Felder (Patch).
 * Rechenkern ist jetzt ts-fsrs; das Produkt-Verhalten „Nochmal → bleibt in
 * der Heute-Queue" ist bewusst beibehalten (Fälligkeit heute statt +1 Tag). */
export function fsrsBewerte(
  karte: Flashcard,
  bewertung: RecallBewertung,
  heute = new Date(),
): Pick<Flashcard, "fsrsS" | "fsrsD" | "fsrsFaellig" | "fsrsWdh"> {
  const { card } = ENGINE.next(zuFsrsKarte(karte, heute), heute, RATING[bewertung]);
  const S = Math.max(S_MIN, Math.min(round2(card.stability), S_MAX));
  const faellig = bewertung === 0 ? heute : card.due; // „Nochmal" → heute erneut
  return {
    fsrsS: S,
    fsrsD: round2(clampD(card.difficulty)),
    fsrsFaellig: iso(new Date(faellig)),
    fsrsWdh: (karte.fsrsWdh ?? 0) + 1,
  };
}

/** Aktuelle Erinnerungs-Wahrscheinlichkeit (0..1). FSRS zuerst, sonst
 * Fallback aus dem SM-2-Zustand; nie geübte Karten → 0. */
export function recallWahrscheinlichkeit(karte: Flashcard, heute = new Date()): number {
  if (karte.fsrsS !== undefined && karte.fsrsWdh) {
    return clamp01(retrievability(elapsedFsrs(karte, heute), karte.fsrsS));
  }
  if ((karte.srsWdh ?? 0) > 0 && karte.srsIntervall) {
    const S = Math.max(1, karte.srsIntervall);
    const due = karte.srsFaellig ? new Date(karte.srsFaellig) : heute;
    const bisFaellig = Math.round((due.getTime() - heute.getTime()) / 86400000);
    return clamp01(retrievability(Math.max(0, S - bisFaellig), S));
  }
  return 0;
}

/** Fällige Karten: nie im FSRS geübt ODER fsrsFaellig ≤ heute. */
export function fsrsFaellige(karten: Flashcard[], heute = iso(new Date())): Flashcard[] {
  return karten.filter((k) => !k.fsrsFaellig || k.fsrsFaellig <= heute);
}

export interface RecallStatistik {
  gesamt: number;
  geuebt: number;        // mind. 1 Wiederholung (FSRS oder SM-2)
  faellig: number;
  masteryProzent: number; // Anteil Karten mit gefestigter Stabilität
  oRecall: number;        // Ø Recall über geübte Karten, in %
}

export function recallStatistik(karten: Flashcard[], heute = new Date()): RecallStatistik {
  const heuteIso = iso(heute);
  const geuebt = karten.filter((k) => (k.fsrsWdh ?? 0) > 0 || (k.srsWdh ?? 0) > 0);
  const gefestigt = karten.filter((k) => effektiveStabilitaet(k) >= MASTERY_TAGE).length;
  const oRecall = geuebt.length
    ? Math.round((geuebt.reduce((s, k) => s + recallWahrscheinlichkeit(k, heute), 0) / geuebt.length) * 100)
    : 0;
  return {
    gesamt: karten.length,
    geuebt: geuebt.length,
    faellig: fsrsFaellige(karten, heuteIso).length,
    masteryProzent: karten.length ? Math.round((gefestigt / karten.length) * 100) : 0,
    oRecall,
  };
}

/** „Warum jetzt?"-Begründung (PDF-Transparenzprinzip). */
export function warumJetzt(karte: Flashcard, heute = new Date()): string {
  if (!(karte.fsrsWdh ?? 0) && !(karte.srsWdh ?? 0)) return "neu — noch nie geübt";
  const heuteIso = iso(heute);
  const r = Math.round(recallWahrscheinlichkeit(karte, heute) * 100);
  const due = karte.fsrsFaellig ?? karte.srsFaellig;
  const teile = [`Recall ${r} %`];
  if (due && due < heuteIso) {
    const tage = Math.round((new Date(heuteIso).getTime() - new Date(due).getTime()) / 86400000);
    teile.push(`seit ${tage} Tag${tage === 1 ? "" : "en"} fällig`);
  } else {
    teile.push("heute fällig");
  }
  if (karte.fsrsD !== undefined && karte.fsrsD >= 7) teile.push(`schwierig (D ${Math.round(karte.fsrsD)}/10)`);
  return teile.join(" · ");
}
