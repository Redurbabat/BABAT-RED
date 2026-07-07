import type { DB, IntimaState, IntimaReflexion } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * ❤️ RED Intima — privater 18+-Bildungsbereich.
 *
 * Selbstheilender Sub-State (Muster lex()). Liegt bewusst unter `redOs`,
 * damit er wie Tresor/Tagebuch NIE im KI-/Datenpaket-Export landet.
 * Reflexionen sind privat; kein KI-Agent liest sie.
 * ============================================================ */

export function defaultIntima(): IntimaState {
  return { bestaetigt: false, gelesen: [], xp: 0, quiz: {}, reflexionen: [] };
}

/** Mutator-Zugriff: stellt redOs.intima sicher. */
export function intima(db: DB): IntimaState {
  const r = ros(db);
  if (!r.intima) r.intima = defaultIntima();
  const i = r.intima;
  if (!i.gelesen) i.gelesen = [];
  if (i.xp === undefined) i.xp = 0;
  if (!i.quiz) i.quiz = {};
  if (!i.reflexionen) i.reflexionen = [];
  return i;
}

/** Read-only-Sicht für Komponenten. */
export function leseIntima(db: DB): IntimaState {
  return leseRedOs(db).intima ?? defaultIntima();
}

/* ===== Mutatoren (als (db)=>void-Closures) ===== */

export function bestaetigeVolljaehrig() {
  return (db: DB) => { intima(db).bestaetigt = true; };
}

/** Markiert einen Artikel als gelesen (idempotent) und vergibt einmalig XP. */
export function markiereGelesen(artikelId: string) {
  return (db: DB) => {
    const i = intima(db);
    if (!i.gelesen!.includes(artikelId)) {
      i.gelesen!.push(artikelId);
      i.xp = (i.xp ?? 0) + 5;
    }
  };
}

/** Speichert das beste Quiz-Ergebnis eines Themas (Prozent) + XP für Bestwerte. */
export function speichereQuiz(themaId: string, prozent: number) {
  return (db: DB) => {
    const i = intima(db);
    const bisher = i.quiz![themaId] ?? 0;
    if (prozent > bisher) {
      i.quiz![themaId] = prozent;
      i.xp = (i.xp ?? 0) + Math.round((prozent - bisher) / 10);
    }
  };
}

export function addReflexion(frage: string, text: string) {
  return (db: DB) => {
    const i = intima(db);
    const eintrag: IntimaReflexion = { id: uid(), datum: iso(new Date()), frage, text };
    i.reflexionen = [eintrag, ...(i.reflexionen ?? [])].slice(0, 200);
  };
}

export function loescheReflexion(id: string) {
  return (db: DB) => {
    const i = intima(db);
    i.reflexionen = (i.reflexionen ?? []).filter((r) => r.id !== id);
  };
}

export interface IntimaStatus {
  gelesen: number;
  gesamt: number;
  xp: number;
  level: number;
  quizSchnitt: number; // Ø über absolvierte Themen, %
}

/** Abgeleiteter Fortschritt für den Bereichs-Kopf. */
export function intimaStatus(db: DB, gesamtArtikel: number): IntimaStatus {
  const i = leseIntima(db);
  const quizWerte = Object.values(i.quiz ?? {});
  const quizSchnitt = quizWerte.length
    ? Math.round(quizWerte.reduce((s, v) => s + v, 0) / quizWerte.length)
    : 0;
  const xp = i.xp ?? 0;
  return {
    gelesen: (i.gelesen ?? []).length,
    gesamt: gesamtArtikel,
    xp,
    level: Math.floor(xp / 50) + 1, // je 50 XP ein Level
    quizSchnitt,
  };
}
