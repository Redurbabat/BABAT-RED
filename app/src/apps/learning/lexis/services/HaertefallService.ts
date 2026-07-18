/* 🔥 RED LEXIS — Härtefälle (schwer sitzende Wörter).
 *
 * Rein ableitende Helfer plus EIN Mutator. Sie beantworten „Welche Wörter
 * sitzen am schlechtesten?" allein aus den vorhandenen SM-2-Feldern — KEIN
 * neuer Speicher, KEIN neues Schema-Feld.
 *
 * Bewusst KEINE Dopplung:
 *  - wortSchwierigkeit()/analysiereThemen() (ThemenEmpfehlungService) liefern
 *    THEMEN-Priorität und den per-Wort-Score. Hier wird daraus eine gerankte
 *    WORT-Liste + Übersicht, die es bisher nicht gibt.
 *  - heutePlan() (LexisService) plant fällige/neue Wörter nach Thema/Niveau.
 *    Die Härtefall-Liste ist fächerübergreifend nach Schwierigkeit sortiert.
 *
 * toggleDrill() ist der erste Mutator für das bereits vorhandene, bisher
 * ungenutzte Feld LexisWort.drill (500er #99): manuell als Härtefall markieren.
 */

import type { DB, LexisWort } from "../../../../database/schema";
import { wortSchwierigkeit } from "./ThemenEmpfehlungService";
import { lexSprache } from "./LexisService";

/** Ab welchem Schwierigkeits-Score ein Wort als Härtefall gilt.
 *  60 lässt neutrale, nie geübte Wörter (Score 50) bewusst draußen und fängt
 *  genuin schwere geübte Wörter sowie manuell markierte (Score ≥ 70) ein. */
export const HAERTEFALL_SCHWELLE = 60;

export type HaertefallWort = { wort: LexisWort; score: number };

/** Gerankte Liste der am schwersten sitzenden Wörter (Score absteigend, bei
 * Gleichstand alphabetisch nach Wort). Rein & deterministisch.
 *
 * @param opts.minScore Aufnahme-Schwelle (Standard HAERTEFALL_SCHWELLE).
 * @param opts.max      Obergrenze der Rückgabe (Standard 20). */
export function haertefallListe(
  woerter: LexisWort[],
  heute: string,
  opts: { minScore?: number; max?: number } = {},
): HaertefallWort[] {
  const minScore = opts.minScore ?? HAERTEFALL_SCHWELLE;
  const max = opts.max ?? 20;
  return woerter
    .map((w) => ({ wort: w, score: wortSchwierigkeit(w, heute) }))
    .filter((x) => x.score >= minScore)
    .sort((a, b) => b.score - a.score || a.wort.wort.localeCompare(b.wort.wort))
    .slice(0, max);
}

export type HaertefallUebersicht = {
  /** Wörter mit Score ≥ Schwelle. */
  gesamt: number;
  /** davon sehr hart (Score ≥ 75). */
  sehrHart: number;
  /** manuell als Härtefall markierte Wörter (drill === true). */
  markiert: number;
  /** Ø Score der Härtefälle (0, wenn keine). */
  schnitt: number;
};

/** Zahlen-Übersicht über die Härtefälle. Rein & deterministisch. */
export function haertefallUebersicht(
  woerter: LexisWort[],
  heute: string,
  minScore: number = HAERTEFALL_SCHWELLE,
): HaertefallUebersicht {
  const harte = woerter
    .map((w) => wortSchwierigkeit(w, heute))
    .filter((s) => s >= minScore);
  const summe = harte.reduce((a, s) => a + s, 0);
  return {
    gesamt: harte.length,
    sehrHart: harte.filter((s) => s >= 75).length,
    markiert: woerter.filter((w) => w.drill === true).length,
    schnitt: harte.length ? Math.round(summe / harte.length) : 0,
  };
}

/** 🔥 Kippt das Härtefall-Flag (drill) eines Wortes. Erster Mutator für das
 * bereits vorhandene Feld — hebt ein Wort in den Extra-Drill oder heraus.
 * No-Op bei unbekannter id. */
export function toggleDrill(wortId: string, code?: string) {
  return (db: DB) => {
    const w = lexSprache(db, code).woerter.find((x) => x.id === wortId);
    if (w) w.drill = !w.drill;
  };
}
