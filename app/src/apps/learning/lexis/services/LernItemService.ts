import type { DB, LexisLernItem, LexisRichtungV2, LexisSkill, LexisVersuch } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { sm2, type SrsBewertung } from "../../lernen/services/LernenService";
import { lexSprache, leseLexis } from "./LexisService";

/* ============================================================
 * 🧠 LEXIS-AUFTRAG P1: Lernzustand pro Fertigkeit + Richtung.
 *
 * V1 bewertete über wortAntwort() immer den ganzen Wortdatensatz —
 * „erkennen" und „selbst sagen/schreiben" landeten im selben SRS-Topf.
 * Hier bekommt jedes Wort je (skill, richtung) ein eigenes LernItem.
 *
 * Migration (verlustfrei, Auftrag §7): die alten srs*-Felder am Wort
 * werden NIE gelöscht. Beim ersten Kontakt eines Worts mit einer
 * Fertigkeit wird das Item aus ihnen GESÄT (legacyMixed=true) und ab
 * der ersten echten Antwort eigenständig geführt.
 *
 * EINE führende Engine: SM-2 hinter der ReviewScheduler-Schnittstelle.
 * FSRS bleibt (wie bisher) reine Parallel-Statistik am Wort und
 * entscheidet hier NICHT über Fälligkeit.
 * ============================================================ */

export interface SchedulerZustand {
  srsFaellig?: string;
  srsIntervall?: number;
  srsEf?: number;
  srsWdh?: number;
}

export interface ReviewScheduler {
  answer(zustand: SchedulerZustand, bewertung: SrsBewertung, heute?: Date): SchedulerZustand;
  istFaellig(zustand: SchedulerZustand, heuteIso: string): boolean;
}

/** SM-2 als führende Engine (wrappt die seit langem getestete sm2()). */
export const SM2_SCHEDULER: ReviewScheduler = {
  answer(zustand, bewertung, heute = new Date()) {
    return sm2(
      { id: "item", fachId: "lexis", front: "", back: "", ...zustand },
      bewertung,
      heute,
    );
  },
  istFaellig(zustand, heuteIso) {
    return !zustand.srsFaellig || zustand.srsFaellig <= heuteIso;
  },
};

export function lernItemId(wortId: string, skill: LexisSkill, richtung: LexisRichtungV2): string {
  return `${wortId}|${skill}|${richtung}`;
}

function itemsInPlace(db: DB, code?: string): LexisLernItem[] {
  const s = lexSprache(db, code);
  if (!Array.isArray(s.lernItems)) s.lernItems = [];
  return s.lernItems;
}

function versucheInPlace(db: DB, code?: string): LexisVersuch[] {
  const s = lexSprache(db, code);
  if (!Array.isArray(s.versuche)) s.versuche = [];
  return s.versuche;
}

export const MAX_VERSUCHE = 500;

/** Lesen (Kopie-Semantik der leseLexis-Schicht): alle Items einer Sprache. */
export function leseLernItems(db: DB, code?: string): LexisLernItem[] {
  const l = leseLexis(db);
  const s = l.sprachen[code ?? l.aktiv];
  return Array.isArray(s?.lernItems) ? s.lernItems : [];
}

export function leseVersuche(db: DB, code?: string): LexisVersuch[] {
  const l = leseLexis(db);
  const s = l.sprachen[code ?? l.aktiv];
  return Array.isArray(s?.versuche) ? s.versuche : [];
}

/** Item finden oder aus den Legacy-srs*-Feldern des Worts säen (in-place). */
export function itemFuerInPlace(db: DB, wortId: string, skill: LexisSkill, richtung: LexisRichtungV2, code?: string): LexisLernItem {
  const items = itemsInPlace(db, code);
  const id = lernItemId(wortId, skill, richtung);
  const vorhanden = items.find((i) => i.id === id);
  if (vorhanden) return vorhanden;
  const w = lexSprache(db, code).woerter.find((x) => x.id === wortId);
  const neu: LexisLernItem = {
    id, wortId, skill, richtung, erstellt: iso(new Date()),
    // Vorsichtige Ausgangsschätzung aus dem alten Misch-Zustand (Auftrag §7.4):
    // halbes Intervall, damit eine nur-erkannte Vokabel beim aktiven Abruf
    // nicht monatelang unsichtbar bleibt.
    ...(w?.srsWdh ? {
      srsFaellig: w.srsFaellig,
      srsIntervall: Math.max(1, Math.round((w.srsIntervall ?? 1) / 2)),
      srsEf: w.srsEf,
      srsWdh: Math.min(w.srsWdh, 2),
      legacyMixed: true,
    } : {}),
  };
  items.push(neu);
  return neu;
}

/** Zentrale Antwort-Verbuchung aller Übungsformen (Mutator-Fabrik):
 * aktualisiert das LernItem über die führende Engine und hängt einen
 * Versuch ins gekappte Log. XP/Streak/lernVerlauf laufen bewusst weiter
 * über wortAntwort() (V1-Pfad) — hier passiert NUR das V2-Lernmodell. */
export function verbucheItemAntwort(
  wortId: string, skill: LexisSkill, richtung: LexisRichtungV2,
  bewertung: SrsBewertung, quelle: LexisVersuch["quelle"], code?: string,
) {
  return (db: DB) => {
    const s = lexSprache(db, code);
    if (!s.woerter.some((w) => w.id === wortId)) return; // Wort weg → nichts verbuchen
    const item = itemFuerInPlace(db, wortId, skill, richtung, code);
    Object.assign(item, SM2_SCHEDULER.answer(item, bewertung));
    item.legacyMixed = false;
    const log = versucheInPlace(db, code);
    log.push({ id: uid(), ts: new Date().toISOString(), wortId, skill, richtung, korrekt: bewertung >= 2, bewertung, quelle });
    if (log.length > MAX_VERSUCHE) log.splice(0, log.length - MAX_VERSUCHE);
  };
}

/** Fällige Items (heute, lokale Tagesgrenze) — Basis für den Session-Planer. */
export function faelligeItems(db: DB, code?: string, heuteIso = iso(new Date())): LexisLernItem[] {
  return leseLernItems(db, code).filter((i) => SM2_SCHEDULER.istFaellig(i, heuteIso));
}

/** Fertigkeits-Stärken 0-100 aus echten Versuchen (letzte 200 je Skill zählen).
 * Reine Ableitung für Fortschritt/Planer — keine gespeicherten Zahlen. */
export function skillStaerken(db: DB, code?: string): Partial<Record<LexisSkill, number>> {
  const nachSkill = new Map<LexisSkill, { ok: number; gesamt: number }>();
  for (const v of leseVersuche(db, code)) {
    const e = nachSkill.get(v.skill) ?? { ok: 0, gesamt: 0 };
    e.gesamt += 1;
    if (v.korrekt) e.ok += 1;
    nachSkill.set(v.skill, e);
  }
  const out: Partial<Record<LexisSkill, number>> = {};
  for (const [skill, e] of nachSkill) out[skill] = Math.round((e.ok / Math.max(1, e.gesamt)) * 100);
  return out;
}