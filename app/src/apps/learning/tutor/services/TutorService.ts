import type { DB, Flashcard } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../../features/wissen/services/WissenService";
import { uid } from "../../../../database/store";
import { fsrsBewerte, type RecallBewertung } from "../../recall/services/FsrsService";
import type { Lektion, LektionBlock } from "../data/lektionen";
import { LEKTIONEN } from "../data/lektionen";

/* ============================================================
 * 🎓 RED Tutor — Fortschritt & Karten-Übernahme.
 * Fortschritt (erledigte Block-IDs je Lektion) liegt additiv unter
 * redOs.tutor. Eingebettete Karten können ins echte Recall-System
 * übernommen und dort per FSRS bewertet werden — eine SR-Engine.
 * ============================================================ */

const TUTOR_FACH_ID = "tutor";

interface TutorState {
  fortschritt: Record<string, string[]>;
}

/** Selbstheilend im Mutator (Muster ros()/lex()). */
export function tut(db: DB): TutorState {
  const r = ros(db);
  if (!r.tutor) r.tutor = { fortschritt: {} };
  if (!r.tutor.fortschritt) r.tutor.fortschritt = {};
  return r.tutor;
}

export function leseTutor(db: DB): TutorState {
  const r = leseRedOs(db);
  return r.tutor && r.tutor.fortschritt ? r.tutor : { fortschritt: {} };
}

export function erledigteBloecke(db: DB, lektionId: string): string[] {
  return leseTutor(db).fortschritt[lektionId] || [];
}

export function istErledigt(db: DB, lektionId: string, blockId: string): boolean {
  return erledigteBloecke(db, lektionId).includes(blockId);
}

export interface LektionFortschritt {
  erledigt: number;
  gesamt: number;
  prozent: number;
  fertig: boolean;
}

export function lektionFortschritt(db: DB, lektion: Lektion): LektionFortschritt {
  const erl = new Set(erledigteBloecke(db, lektion.id));
  const relevant = lektion.bloecke.filter((b) => b.typ !== "text").map((b) => b.id);
  // Text-Blöcke gelten als „gelesen", sobald man sie einmal markiert; für die
  // Quote zählen wir Karten/Quiz (die aktiven Blöcke). Falls keine da sind,
  // zählt Gesamtzahl aller Blöcke.
  const basis = relevant.length ? relevant : lektion.bloecke.map((b) => b.id);
  const erledigt = basis.filter((id) => erl.has(id)).length;
  const gesamt = basis.length;
  const prozent = gesamt ? Math.round((erledigt / gesamt) * 100) : 0;
  return { erledigt, gesamt, prozent, fertig: gesamt > 0 && erledigt === gesamt };
}

/** Block als erledigt markieren (idempotent). */
export function markiereErledigt(lektionId: string, blockId: string) {
  return (db: DB) => {
    const t = tut(db);
    const liste = t.fortschritt[lektionId] || [];
    if (!liste.includes(blockId)) t.fortschritt[lektionId] = [...liste, blockId];
  };
}

/** Erledigt-Markierung zurücknehmen. */
export function loescheErledigt(lektionId: string, blockId: string) {
  return (db: DB) => {
    const t = tut(db);
    t.fortschritt[lektionId] = (t.fortschritt[lektionId] || []).filter((id) => id !== blockId);
  };
}

/** Eine eingebettete Karte im echten Bestand finden (per Vorder-/Rückseite). */
export function findeKarte(db: DB, front: string, back: string): Flashcard | undefined {
  return (db.flashcards || []).find((k) => k.front === front && k.back === back);
}

/**
 * Eine eingebettete Tutor-Karte üben: bei Bedarf ins echte Recall-System
 * übernehmen (Fach „tutor"), dann per FSRS bewerten. Markiert den Block als
 * erledigt. Schreibt echte SRS-Felder — nutzt die EINE FSRS-Engine.
 */
export function uebeTutorKarte(
  lektion: Lektion,
  block: Extract<LektionBlock, { typ: "karte" }>,
  bewertung: RecallBewertung,
) {
  return (db: DB) => {
    if (!db.flashcards) db.flashcards = [];
    // Tutor-Fach sicherstellen (additiv, ohne bestehende Fächer zu berühren)
    if (!(db.faecher || []).some((f) => f.id === TUTOR_FACH_ID)) {
      db.faecher = [
        ...(db.faecher || []),
        { id: TUTOR_FACH_ID, name: "RED Tutor", color: "#38bdf8", semesterId: "", noten: [], summary: "", wunschnote: "", zeugnisziel: "", zeugnisAnzahl: 0 },
      ];
    }
    let karte = db.flashcards.find((k) => k.front === block.front && k.back === block.back);
    if (!karte) {
      karte = { id: uid(), fachId: TUTOR_FACH_ID, front: block.front, back: block.back };
      db.flashcards = [...db.flashcards, karte];
    }
    const patch = fsrsBewerte(karte, bewertung);
    db.flashcards = db.flashcards.map((k) => (k.id === karte!.id ? { ...k, ...patch } : k));
    // Block als erledigt vermerken
    const t = tut(db);
    const liste = t.fortschritt[lektion.id] || [];
    if (!liste.includes(block.id)) t.fortschritt[lektion.id] = [...liste, block.id];
  };
}

/** Gesamt-Fortschritt über alle Lektionen (fürs Dashboard/Übersicht). */
export function tutorGesamt(db: DB): { fertige: number; gesamt: number } {
  const fertige = LEKTIONEN.filter((l) => lektionFortschritt(db, l).fertig).length;
  return { fertige, gesamt: LEKTIONEN.length };
}
