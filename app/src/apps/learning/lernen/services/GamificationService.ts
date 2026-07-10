import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * Learning-Gamification: XP, Level, Streak und Note-6-Fortschritt —
 * REIN aus den echten Lern-Daten abgeleitet (Karten-Wiederholungen,
 * Quiz-Verlauf, Noten). Keine neuen Speicher-Mutationen, kein Risiko.
 * ============================================================ */

export interface GamiStand {
  xp: number;
  level: number;
  titel: string;
  xpImLevel: number;    // XP innerhalb des aktuellen Levels
  xpProLevel: number;   // XP-Spanne bis zum nächsten Level
  levelProzent: number; // 0..100 Fortschritt im Level
  streak: number;       // aufeinanderfolgende Lern-Tage (aus Quiz-Verlauf)
  avg: number | null;   // Notenschnitt
  note6Prozent: number; // avg/6 in %
}

const TITEL = ["Neuling", "Lehrling", "Geselle", "Fortgeschritten", "Profi", "Meister", "Großmeister", "Note-6-Anwärter", "Note-6-Legende"];

const levelFuerXp = (xp: number): number => Math.floor(Math.sqrt(Math.max(0, xp) / 60)) + 1;
const xpFuerLevel = (level: number): number => Math.pow(level - 1, 2) * 60;

export function berechneGami(db: DB): GamiStand {
  const karten = db.flashcards || [];
  const quiz = leseRedOs(db).quizVerlauf || [];
  const faecher = db.faecher || [];

  // XP aus echter Aktivität
  const wiederholungen = karten.reduce((s, k) => s + (k.srsWdh ?? 0), 0);
  const richtigeAntworten = quiz.reduce((s, q) => s + (q.richtig ?? 0), 0);
  const noten = faecher.reduce((s, f) => s + f.noten.length, 0);
  const xp = wiederholungen * 10 + richtigeAntworten * 5 + noten * 20;

  const level = levelFuerXp(xp);
  const xpImLevel = xp - xpFuerLevel(level);
  const xpProLevel = Math.max(1, xpFuerLevel(level + 1) - xpFuerLevel(level));
  const levelProzent = Math.min(100, Math.round((xpImLevel / xpProLevel) * 100));

  // Streak: aufeinanderfolgende Tage mit Quiz-Aktivität (Verlauf hat Datum).
  // filter(Boolean): alte Verlaufseinträge ohne datum dürfen den Set nicht mit
  // undefined fluten. Cursor via setDate() statt Millisekunden-Arithmetik —
  // sonst würde die Frühjahrs-DST-Lücke eine gültige Streak ~1×/Jahr brechen.
  const tageSet = new Set(quiz.map((q) => q.datum).filter(Boolean) as string[]);
  const tage = [...tageSet].sort().reverse();
  let streak = 0;
  const heute = iso(new Date());
  const gestern = iso(new Date(Date.now() - 86400000));
  if (tage[0] === heute || tage[0] === gestern) {
    const cursor = new Date(`${tage[0]}T12:00:00`); // Mittag = DST-sicher
    for (const t of tage) {
      if (t === iso(cursor)) { streak++; cursor.setDate(cursor.getDate() - 1); }
      else break;
    }
  }

  // Notenschnitt (gewichtet) → Note-6-Fortschritt
  let sw = 0, w = 0;
  faecher.forEach((f) => f.noten.forEach((n) => { const g = n.gewichtung || 1; sw += n.wert * g; w += g; }));
  const avg = w ? Math.round((sw / w) * 100) / 100 : null;
  const note6Prozent = avg ? Math.min(100, Math.round((avg / 6) * 100)) : 0;

  const titel = TITEL[Math.min(TITEL.length - 1, level - 1)];
  return { xp, level, titel, xpImLevel, xpProLevel, levelProzent, streak, avg, note6Prozent };
}
