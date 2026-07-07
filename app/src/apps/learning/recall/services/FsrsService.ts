import type { Flashcard } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

/* ============================================================
 * RED Recall — FSRS-4.5-light Scheduler.
 *
 * Ein moderner, gedächtnismodell-basierter Wiederholungs-Planer,
 * PARALLEL zur bestehenden SM-2-Engine (`sm2()` in LernenService).
 * SM-2 bleibt komplett unangetastet — RED Recall schreibt in eigene,
 * additive Felder am Flashcard (fsrsS/fsrsD/fsrsFaellig/fsrsWdh).
 *
 * FSRS (Free Spaced Repetition Scheduler) modelliert je Karte:
 *  • Stabilität S   — Tage, bis die Erinnerungs-Wahrscheinlichkeit auf
 *                     die Ziel-Retention (90 %) fällt.
 *  • Difficulty D   — 1..10, wie zäh die Karte ist.
 * Aus S + verstrichener Zeit t ergibt sich die Retrievability
 * R(t) = (1 + FACTOR·t/S)^DECAY — die Wahrscheinlichkeit, die Karte
 * jetzt noch zu erinnern. Fällig ist eine Karte, wenn R ≈ 90 %.
 *
 * Gewichte w[0..18] = FSRS-4.5-Standard. Deterministisch, ohne Zufall,
 * ohne externe Abhängigkeit — testbar und offline.
 * ============================================================ */

/** Bewertung wie im restlichen RED OS: 0 Nochmal · 1 Schwer · 2 Gut · 3 Einfach. */
export type RecallBewertung = 0 | 1 | 2 | 3;

/** FSRS-4.5 Standard-Gewichte (19). */
const W = [
  0.4072, 1.1829, 3.1262, 15.4722, 7.2102, 0.5316, 1.0651, 0.0234, 1.616, 0.1544,
  1.0824, 1.9813, 0.0953, 0.2975, 2.2042, 0.2407, 2.9466, 0.5034, 0.6567,
];

const DECAY = -0.5;
const FACTOR = 19 / 81; // = 0.9^(1/DECAY) − 1  → Intervall ≈ S bei 90 % Retention
const ZIEL_RETENTION = 0.9;
const S_MIN = 0.1;
const S_MAX = 3650; // 10 Jahre Deckel
const MASTERY_TAGE = 21; // ab dieser Stabilität gilt eine Karte als „gefestigt"

const clampD = (d: number) => Math.max(1, Math.min(10, d));
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const round2 = (x: number) => Math.round(x * 100) / 100;

/** Retrievability: Wahrscheinlichkeit, die Karte nach t Tagen noch zu erinnern. */
export function retrievability(elapsedTage: number, S: number): number {
  return Math.pow(1 + FACTOR * Math.max(0, elapsedTage) / Math.max(S_MIN, S), DECAY);
}

/** Nächstes Intervall (Tage) für die Ziel-Retention — ≈ round(S) bei 90 %. */
export function intervall(S: number, retention = ZIEL_RETENTION): number {
  return Math.max(1, Math.round((S / FACTOR) * (Math.pow(retention, 1 / DECAY) - 1)));
}

/* ---- FSRS-Kernformeln ---- */
function anfangsStabilitaet(g: number): number {
  return Math.max(S_MIN, W[g - 1]); // g = 1..4
}
function anfangsDifficulty(g: number): number {
  return clampD(W[4] - Math.exp(W[5] * (g - 1)) + 1);
}
function naechstesDifficulty(D: number, g: number): number {
  const linear = D - W[6] * (g - 3);
  const d0easy = clampD(W[4] - Math.exp(W[5] * 3) + 1); // Mean-Reversion Richtung „Einfach"
  return clampD(W[7] * d0easy + (1 - W[7]) * linear);
}
function stabilitaetErfolg(S: number, D: number, R: number, g: number): number {
  const hard = g === 2 ? W[15] : 1;
  const easy = g === 4 ? W[16] : 1;
  const zuwachs = Math.exp(W[8]) * (11 - D) * Math.pow(S, -W[9]) * (Math.exp(W[10] * (1 - R)) - 1) * hard * easy;
  return S * (1 + zuwachs);
}
function stabilitaetVergessen(S: number, D: number, R: number): number {
  const sf = W[11] * Math.pow(D, -W[12]) * (Math.pow(S + 1, W[13]) - 1) * Math.exp(W[14] * (1 - R));
  return Math.min(sf, S); // Post-Lapse-Stabilität nie über der vorherigen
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

/** Bewertet eine Karte und liefert die aktualisierten FSRS-Felder (Patch). */
export function fsrsBewerte(
  karte: Flashcard,
  bewertung: RecallBewertung,
  heute = new Date(),
): Pick<Flashcard, "fsrsS" | "fsrsD" | "fsrsFaellig" | "fsrsWdh"> {
  const g = bewertung + 1; // 0..3 → FSRS 1..4 (Again/Hard/Good/Easy)
  const erstesFsrs = karte.fsrsS === undefined || !karte.fsrsWdh;

  let S: number;
  let D: number;
  if (erstesFsrs) {
    S = anfangsStabilitaet(g);
    D = anfangsDifficulty(g);
  } else {
    const R = retrievability(elapsedFsrs(karte, heute), karte.fsrsS as number);
    D = naechstesDifficulty(karte.fsrsD ?? 5, g);
    S = g === 1
      ? stabilitaetVergessen(karte.fsrsS as number, D, R)
      : stabilitaetErfolg(karte.fsrsS as number, D, R, g);
  }
  S = Math.max(S_MIN, Math.min(S, S_MAX));

  const tage = g === 1 ? 0 : intervall(S); // „Nochmal" → heute erneut
  const f = new Date(heute);
  f.setDate(f.getDate() + tage);
  return { fsrsS: round2(S), fsrsD: round2(D), fsrsFaellig: iso(f), fsrsWdh: (karte.fsrsWdh ?? 0) + 1 };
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
