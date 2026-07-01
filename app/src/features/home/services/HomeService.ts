import type { DB, KalenderEvent } from "../../../database/schema";
import { iso } from "../../../utils/date";
import { expandEvents } from "../../kalender/services/KalenderService";

export const ZITATE = [
  "Der beste Zeitpunkt anzufangen war gestern. Der zweitbeste ist jetzt.",
  "Erfolg ist die Summe kleiner Anstrengungen, die täglich wiederholt werden.",
  "Du schaffst das! 💪",
  "Jeder Experte war einmal ein Anfänger.",
  "Träume groß, fange klein an, handle jetzt.",
  "Disziplin ist die Brücke zwischen Zielen und Erfolg.",
  "Es ist nie zu spät, das zu werden, was du sein könntest.",
  "Lerne jeden Tag etwas Neues.",
  "Fortschritt, nicht Perfektion.",
  "Du bist stärker als du denkst! ⭐",
];

export function greeting(): string {
  const hour = new Date().getHours();
  return hour < 12 ? "Guten Morgen" : hour < 17 ? "Guten Tag" : "Guten Abend";
}

export function zitatDesTages(): string {
  return ZITATE[new Date().getDate() % ZITATE.length];
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export interface ProduktivScore {
  score: number;
  emoji: string;
}

export function produktivScore(db: DB): ProduktivScore {
  const today = iso(new Date());
  const gwh = db.gewohnheiten || [];
  const doneG = gwh.filter((g) => (g.checks || []).includes(today)).length;
  const todos = db.todos || [];
  const todosDone = todos.filter((t) => t.done).length;
  const ha = db.hausaufgaben || [];
  const haDone = ha.filter((h) => h.done).length;
  const tagebuchHeute = (db.tagebuch || []).some((e) => e.date === today) ? 1 : 0;

  let score = 0;
  if (gwh.length) score += Math.round((doneG / gwh.length) * 40);
  if (todos.length) score += Math.round((todosDone / todos.length) * 30);
  if (ha.length) score += Math.round((haDone / ha.length) * 20);
  score += tagebuchHeute * 10;

  const emoji = score >= 80 ? "🌟" : score >= 50 ? "💪" : "📈";
  return { score, emoji };
}

export interface HomeData {
  upcoming: KalenderEvent[];
  offeneTodos: number;
  habitsDone: number;
  habitsTotal: number;
  avgNote: number;
  produktiv: ProduktivScore;
}

export function computeHome(db: DB): HomeData {
  const today = iso(new Date());
  const upcoming = expandEvents(db.kalender || [], today, iso(addDays(new Date(), 7)))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  const offeneTodos = (db.todos || []).filter((t) => !t.done).length;
  const gwh = db.gewohnheiten || [];
  const habitsDone = gwh.filter((g) => (g.checks || []).includes(today)).length;

  let sw = 0, w = 0;
  (db.faecher || []).forEach((f) =>
    f.noten.forEach((n) => {
      const g = n.gewichtung || 1;
      sw += n.wert * g;
      w += g;
    })
  );
  const avgNote = w ? sw / w : 0;

  return {
    upcoming,
    offeneTodos,
    habitsDone,
    habitsTotal: gwh.length,
    avgNote,
    produktiv: produktivScore(db),
  };
}

export function saveSchnellNotiz(text: string) {
  return (db: DB) => {
    db.schnellNotiz = text;
  };
}
