import type { DB } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { baueQuiz } from "../../lernen/services/LernenService";
import { leseLexis } from "../../lexis/services/LexisService";

/* ============================================================
 * 🎮 RED Arena — Zustand + Logik (ohne React).
 * Ein echtes Wissens-Roguelike: der Kampf wird von den EIGENEN Lernkarten
 * bzw. LEXIS-Wörtern des Nutzers gespeist. Fortschritt (Highscore etc.) liegt
 * additiv unter redOs.arena, selbstheilend (Muster ros()). Belohnung fließt in
 * die bestehende XP-Ökonomie (redOs.gamification) — keine Doppelung.
 * ============================================================ */

export interface ArenaFrage {
  frage: string;
  optionen: string[];
  richtig: number;
}

export interface ArenaStand {
  highscore: number;
  letzterScore: number;
  gespielt: number;
  besteWelle: number;
}

const DEFAULT_ARENA: ArenaStand = { highscore: 0, letzterScore: 0, gespielt: 0, besteWelle: 0 };

/** Selbstheilend im Mutator. */
export function arena(db: DB): ArenaStand {
  const r = ros(db);
  if (!r.arena) r.arena = { ...DEFAULT_ARENA };
  return r.arena;
}

export function leseArena(db: DB): ArenaStand {
  return leseRedOs(db).arena ?? { ...DEFAULT_ARENA };
}

/* Eingebaute Demo-Fragen, damit das Spiel auch mit leerer DB läuft. */
const DEMO: ArenaFrage[] = [
  { frage: "Was ist RED?", optionen: ["Ein Auto", "Dein digitales Betriebssystem", "Eine Farbe", "Ein Spiel"], richtig: 1 },
  { frage: "Wie heißt die Lern-Wiederholung?", optionen: ["Spaced Repetition", "Copy-Paste", "Cramming", "Skimming"], richtig: 0 },
  { frage: "1 + 2 · 3 = ?", optionen: ["9", "7", "6", "5"], richtig: 1 },
  { frage: "Hauptstadt der Schweiz?", optionen: ["Zürich", "Genf", "Bern", "Basel"], richtig: 2 },
  { frage: "Wie viele Sicherheitsregeln (Elektro)?", optionen: ["3", "4", "5", "7"], richtig: 2 },
  { frage: "„Spas“ heißt auf Kurmancî?", optionen: ["Hallo", "Danke", "Tschüss", "Ja"], richtig: 1 },
];

/** Audit-Fix: echter Fisher-Yates-Shuffle — die frühere Index-Rotation legte
 * die richtige Antwort immer auf denselben Platz (vorhersehbar). */
function mische<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Audit: benannte Konstanten statt Magic Numbers. */
export const ARENA_POOL = 20;   // max. Fragen im Pool
export const ARENA_MIN = 4;     // Mindestzahl für ein echtes Wissens-Tor

/**
 * Fragen-Pool fürs „Wissens-Tor". Bevorzugt echte Lernkarten (baueQuiz),
 * dann LEXIS-Wörter, sonst Demo-Fragen. Immer ≥ 4 Fragen zurück.
 */
export function spielKarten(db: DB): ArenaFrage[] {
  const ausKarten = baueQuiz(db.flashcards || [], null, ARENA_POOL).map((q) => ({
    frage: q.frage,
    optionen: q.optionen,
    richtig: q.richtig,
  }));
  if (ausKarten.length >= ARENA_MIN) return mische(ausKarten);

  // LEXIS-Wörter → Übersetzungs-Quiz
  const l = leseLexis(db);
  const woerter = (l.sprachen[l.aktiv]?.woerter ?? []).filter((w) => w.wort && w.uebers);
  const ausLexis: ArenaFrage[] = [];
  if (woerter.length >= ARENA_MIN) {
    for (const w of mische(woerter).slice(0, ARENA_POOL)) {
      const falsche = mische(woerter.filter((x) => x.uebers !== w.uebers)).slice(0, 3).map((x) => x.uebers);
      if (falsche.length < 3) continue;
      const optionen = mische([w.uebers, ...falsche]);
      ausLexis.push({ frage: w.wort, optionen, richtig: optionen.indexOf(w.uebers) });
    }
  }

  const zusammen = [...ausKarten, ...ausLexis];
  return zusammen.length >= ARENA_MIN ? zusammen : mische(DEMO);
}

/**
 * Spielende: Highscore/beste Welle aktualisieren, XP gutschreiben
 * (gleiche Ökonomie wie MissionService: redOs.gamification.xp), gespielt++.
 */
export function beendeSpiel(score: number, welle: number) {
  return (db: DB) => {
    const a = arena(db);
    a.letzterScore = score;
    a.gespielt += 1;
    if (score > a.highscore) a.highscore = score;
    if (welle > a.besteWelle) a.besteWelle = welle;

    // XP in die bestehende Gamification-Ökonomie (additiv, selbstheilend)
    const r = ros(db);
    if (!r.gamification) r.gamification = { xp: 0, claims: [] };
    r.gamification.xp = (r.gamification.xp || 0) + Math.max(0, Math.floor(score / 10));
  };
}
