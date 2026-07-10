import type { DB, KalenderEvent, HausaufgabeEintrag, PruefungEintrag } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { expandEvents } from "../../../projects/kalender/services/KalenderService";
import { istAktivAm } from "../../../projects/gewohnheiten/services/GewohnheitenService";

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
  "Wer kämpft, kann verlieren. Wer nicht kämpft, hat schon verloren.",
  "Ein Ziel ohne Plan ist nur ein Wunsch.",
  "Motivation bringt dich in Gang, Gewohnheit hält dich am Laufen.",
  "Kleine Schritte jeden Tag führen zu großen Ergebnissen.",
  "Die Zukunft hängt davon ab, was du heute tust.",
  "Fehler sind der Beweis, dass du es versuchst.",
  "Vergleiche dich mit dem, der du gestern warst.",
  "Auch der längste Weg beginnt mit einem einzelnen Schritt.",
  "Gib niemals auf, denn genau da wendet sich oft das Blatt.",
  "Erfolg ist kein Zufall, sondern harte Arbeit und Ausdauer.",
  "Deine einzige Grenze bist du selbst.",
  "Träume nicht dein Leben, sondern lebe deinen Traum.",
  "Es gibt keinen Aufzug zum Erfolg – nimm die Treppe.",
  "Wer aufhört, besser zu werden, hat aufgehört, gut zu sein.",
  "Konzentriere dich auf den Fortschritt, nicht auf die Perfektion.",
  "Heute ist der erste Tag vom Rest deines Lebens.",
  "Mut steht am Anfang des Handelns, Glück am Ende.",
  "Wer will, findet Wege. Wer nicht will, findet Gründe.",
  "Erfolg beginnt im Kopf.",
  "Der Weg entsteht, indem man ihn geht.",
  "Sei die beste Version von dir selbst.",
  "Große Dinge passieren nie in der Komfortzone.",
  "Was du heute säst, wirst du morgen ernten.",
  "Beständigkeit schlägt Talent.",
  "Jeder Tag ist eine neue Chance.",
  "Glaube an dich, auch wenn es niemand sonst tut.",
  "Erledige zuerst das Wichtigste, nicht das Einfachste.",
  "Deine Gewohnheiten formen deine Zukunft.",
  "Fang an, wo du stehst. Nutze, was du hast. Tu, was du kannst.",
  "Das Geheimnis des Vorankommens ist anzufangen.",
  "Erfolg ist die Fähigkeit, von Misserfolg zu Misserfolg zu gehen, ohne die Begeisterung zu verlieren.",
  "Zeit, die du genießt, ist keine verschwendete Zeit.",
  "Wer nichts riskiert, gewinnt nichts.",
  "Sei geduldig mit dir – Wachstum braucht Zeit.",
  "Die beste Investition ist die in dich selbst.",
  "Erfolg mag den Vorbereiteten.",
  "Ausdauer wird früher oder später belohnt.",
  "Ändere deine Gedanken und du änderst deine Welt.",
  "Nicht warten auf den perfekten Moment – den Moment perfekt machen.",
  "Wer hoch hinaus will, muss klein anfangen.",
  "Aus Steinen, die dir in den Weg gelegt werden, kannst du Schönes bauen.",
  "Erfolg ist die Summe richtiger Entscheidungen.",
  "Jeder Meister war einmal eine Katastrophe.",
  "Deine Einstellung bestimmt deine Richtung.",
  "Tu heute etwas, wofür dein zukünftiges Ich dir dankt.",
  "Es ist nie zu spät für einen neuen Anfang.",
  "Disziplin ist Freiheit.",
  "Fokus ist die Kunst, Nein zu sagen.",
  "Erfolg ist, wenn Vorbereitung auf Gelegenheit trifft.",
  "Wer eine Stunde investiert, spart oft einen ganzen Tag.",
  "Nicht jeder Tag ist gut, aber in jedem Tag steckt etwas Gutes.",
  "Die Summe deiner kleinen Gewohnheiten ist dein Leben.",
  "Perfektion ist der Feind des Fertigwerdens.",
  "Ruhe ist keine Faulheit – Erholung ist Teil der Arbeit.",
  "Was dich heute überfordert, wird dich morgen tragen.",
  "Fang klein an, aber fang an.",
  "Der Unterschied zwischen Wunsch und Ziel ist ein Datum.",
  "Wer sich selbst führt, braucht keine Ausreden.",
  "Klarheit entsteht durch Handeln, nicht durch Grübeln.",
  "Ein bisschen jeden Tag schlägt viel an einem Tag.",
  "Mut ist nicht die Abwesenheit von Angst, sondern das Handeln trotz ihr.",
  "Dein zukünftiges Ich schaut zu – mach es stolz.",
];

export function greeting(): string {
  const hour = new Date().getHours();
  return hour < 12 ? "Guten Morgen" : hour < 17 ? "Guten Tag" : "Guten Abend";
}

export function zitatDesTages(): string {
  const d = new Date();
  const start = new Date(d.getFullYear(), 0, 0);
  const tagImJahr = Math.floor((d.getTime() - start.getTime()) / 86400000);
  return ZITATE[tagImJahr % ZITATE.length];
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

export interface OffeneHausaufgabe extends HausaufgabeEintrag {
  fachName: string;
  ueberfaellig: boolean;
}

export interface AnstehendePruefung extends PruefungEintrag {
  fachName: string;
  inTagen: number;
}

export interface MonatsBilanz {
  einnahmen: number;
  ausgaben: number;
  bilanz: number;
}

export interface HomeData {
  upcoming: KalenderEvent[];
  offeneTodos: number;
  habitsDone: number;
  habitsTotal: number;
  avgNote: number;
  produktiv: ProduktivScore;
  monat: MonatsBilanz;
  hausaufgaben: OffeneHausaufgabe[];
  pruefungen: AnstehendePruefung[];
}

export function computeHome(db: DB): HomeData {
  const today = iso(new Date());
  const upcoming = expandEvents(db.kalender || [], today, iso(addDays(new Date(), 7)))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 5);

  const offeneTodos = (db.todos || []).filter((t) => !t.done).length;
  // Nur heute aktive Gewohnheiten zählen (500er #352 — Wochentag-Gewohnheiten)
  const gwh = (db.gewohnheiten || []).filter((g) => istAktivAm(g));
  const habitsDone = gwh.filter((g) => (g.checks || []).includes(today)).length;

  let sw = 0, w = 0;
  (db.faecher || []).forEach((f) =>
    (f.noten || []).forEach((n) => {
      const g = n.gewichtung || 1;
      sw += n.wert * g;
      w += g;
    })
  );
  const avgNote = w ? sw / w : 0;

  // Monats-Bilanz (aktueller Monat)
  const monatPrefix = today.slice(0, 7);
  const eintraege = (db.finanzen?.eintraege || []).filter((e) => e.date?.startsWith(monatPrefix));
  const einnahmen = eintraege.filter((e) => e.typ === "ein").reduce((s, e) => s + e.betrag, 0);
  const ausgaben = eintraege.filter((e) => e.typ === "aus").reduce((s, e) => s + e.betrag, 0);

  const fachName = (id: string) => (db.faecher || []).find((f) => f.id === id)?.name || "—";

  const hausaufgaben: OffeneHausaufgabe[] = (db.hausaufgaben || [])
    .filter((h) => !h.done)
    .sort((a, b) => (a.faellig || "9999").localeCompare(b.faellig || "9999"))
    .slice(0, 5)
    .map((h) => ({ ...h, fachName: fachName(h.fachId), ueberfaellig: !!h.faellig && h.faellig < today }));

  const pruefungen: AnstehendePruefung[] = (db.pruefungen || [])
    .filter((p) => p.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3)
    .map((p) => ({
      ...p,
      fachName: fachName(p.fachId),
      inTagen: Math.round((new Date(p.date).getTime() - new Date(today).getTime()) / 86400000),
    }));

  return {
    upcoming,
    offeneTodos,
    habitsDone,
    habitsTotal: gwh.length,
    avgNote,
    produktiv: produktivScore(db),
    monat: { einnahmen, ausgaben, bilanz: einnahmen - ausgaben },
    hausaufgaben,
    pruefungen,
  };
}

export function saveSchnellNotiz(text: string) {
  return (db: DB) => {
    db.schnellNotiz = text;
  };
}

/* ===== Timeline: die nächsten 7 Tage als ein chronologischer Strom ===== */
export interface TimelineItem {
  icon: string;
  text: string;
  sub: string; // z.B. Uhrzeit oder Fach
  tab: string; // Ziel-Bereich beim Klick
  time: string; // "HH:MM" oder "" (für Sortierung innerhalb des Tages)
}

export interface TimelineTag {
  date: string;
  items: TimelineItem[];
}

/** Nächstes Vorkommen einer Erinnerung als ISO-Datum (oder null, wenn außerhalb). */
function erinnerungsDatum(zeit: number, repeat: string, today: string, bis: string): string | null {
  const d = new Date(zeit);
  if (repeat === "taeglich") return today;
  if (repeat === "woechentlich") {
    const ziel = d.getDay();
    const t = new Date(`${today}T12:00`);
    for (let i = 0; i < 7; i++) {
      if (t.getDay() === ziel) return iso(t);
      t.setDate(t.getDate() + 1);
    }
    return null;
  }
  const tag = iso(d);
  return tag >= today && tag <= bis ? tag : null;
}

export function timeline(db: DB, tage = 7): TimelineTag[] {
  const today = iso(new Date());
  const bis = iso(addDays(new Date(), tage));
  const proTag = new Map<string, TimelineItem[]>();
  const put = (date: string, item: TimelineItem) => {
    if (!proTag.has(date)) proTag.set(date, []);
    proTag.get(date)!.push(item);
  };

  expandEvents(db.kalender || [], today, bis).forEach((e) =>
    put(e.date, { icon: "📅", text: e.title, sub: e.time || "", tab: "kalender", time: e.time || "" })
  );

  const fachName = (id: string) => (db.faecher || []).find((f) => f.id === id)?.name || "";
  (db.hausaufgaben || [])
    .filter((h) => !h.done && h.faellig && h.faellig >= today && h.faellig <= bis)
    .forEach((h) => put(h.faellig, { icon: "📚", text: h.titel, sub: fachName(h.fachId), tab: "schule", time: "" }));

  (db.pruefungen || [])
    .filter((p) => p.date >= today && p.date <= bis)
    .forEach((p) => put(p.date, { icon: "✏️", text: `Prüfung: ${p.titel}`, sub: fachName(p.fachId), tab: "schule", time: "" }));

  (db.erinnerungen || [])
    .filter((e) => !e.erledigt)
    .forEach((e) => {
      const datum = erinnerungsDatum(e.zeit, e.repeat, today, bis);
      if (!datum) return;
      const hhmm = new Date(e.zeit).toTimeString().slice(0, 5);
      put(datum, { icon: "🔔", text: e.text, sub: hhmm, tab: "erinnerungen", time: hhmm });
    });

  return [...proTag.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, items]) => ({
      date,
      items: items.sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99")),
    }));
}
