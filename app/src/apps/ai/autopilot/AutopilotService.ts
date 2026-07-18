import type { DB } from "../../../database/schema";
import { iso } from "../../../utils/date";
import { computeHome } from "../../home/home/services/HomeService";
import { findeDuplikate, findeVeraltete, isolierteNotizen, leseRedOs, ros } from "../../brain/wissen/services/WissenService";

/* ============================================================
 * 🧹 RED Autopilot — tägliches Auto-Aufräumen.
 * Findet deterministisch Aufräum-Baustellen (verwaiste/leere/doppelte/
 * veraltete Notizen, erledigte To-Dos & Erinnerungen, Überfälliges) und
 * bietet Ein-Klick-Fixes. Grundsatz (CLAUDE.md): niemals automatisch
 * Nutzerdaten löschen — jede Aktion braucht einen Klick, und gelöscht
 * werden nur LEERE bzw. ERLEDIGTE Einträge, nie echte Inhalte.
 * Nutzt die vorhandenen Helfer aus WissenService (kein Duplikat).
 * ============================================================ */

export interface AutopilotBefund {
  id: string;
  ico: string;
  titel: string;
  detail: string;
  anzahl: number;
  ton: "ok" | "hinweis" | "aktion";
  tab?: string;
  aktion?: { label: string; mutator: (db: DB) => void };
}

function leereNotizen(db: DB) {
  return leseRedOs(db).notizen.filter((n) => !n.vorlage && n.inhalt.trim() === "");
}

export function loescheLeereNotizen() {
  return (db: DB) => {
    const ids = new Set(leereNotizen(db).map((n) => n.id));
    const r = ros(db);
    r.notizen = r.notizen.filter((n) => !ids.has(n.id));
  };
}
export function raeumeErledigteTodos() {
  return (db: DB) => { db.todos = (db.todos || []).filter((t) => !t.done); };
}
export function raeumeErledigteErinnerungen() {
  return (db: DB) => { db.erinnerungen = (db.erinnerungen || []).filter((e) => !e.erledigt); };
}

export function autopilotBefunde(db: DB): AutopilotBefund[] {
  const notizen = leseRedOs(db).notizen;
  const h = computeHome(db);
  const out: AutopilotBefund[] = [];

  // Aktionen (Ein-Klick-Fix, sicher)
  const leer = leereNotizen(db);
  if (leer.length) out.push({
    id: "leer", ico: "📄", titel: "Leere Notizen", anzahl: leer.length,
    detail: `${leer.length} Notiz(en) ohne Inhalt`, ton: "aktion",
    aktion: { label: `${leer.length} leere Notizen löschen`, mutator: loescheLeereNotizen() },
  });

  const doneTodos = (db.todos || []).filter((t) => t.done).length;
  if (doneTodos) out.push({
    id: "todos", ico: "✅", titel: "Erledigte To-Dos", anzahl: doneTodos,
    detail: `${doneTodos} abgehakte To-Do(s) im Weg`, ton: "aktion",
    aktion: { label: `${doneTodos} erledigte aufräumen`, mutator: raeumeErledigteTodos() },
  });

  const doneErin = (db.erinnerungen || []).filter((e) => e.erledigt).length;
  if (doneErin) out.push({
    id: "erinnerungen", ico: "🔔", titel: "Erledigte Erinnerungen", anzahl: doneErin,
    detail: `${doneErin} erledigte Erinnerung(en)`, ton: "aktion",
    aktion: { label: `${doneErin} aufräumen`, mutator: raeumeErledigteErinnerungen() },
  });

  // Hinweise (Nutzer entscheidet selbst, kein Auto-Fix)
  const isoliert = isolierteNotizen(notizen).length;
  if (isoliert) out.push({
    id: "verwaist", ico: "🧩", titel: "Verwaiste Notizen", anzahl: isoliert,
    detail: `${isoliert} Notiz(en) ohne Verknüpfung — mit [[Wikilinks]] einbinden`, ton: "hinweis", tab: "knowledge",
  });
  const dups = findeDuplikate(notizen).length;
  if (dups) out.push({
    id: "duplikat", ico: "👯", titel: "Doppelte Notiz-Titel", anzahl: dups,
    detail: `${dups} Titel kommt/kommen doppelt vor — zusammenführen?`, ton: "hinweis", tab: "knowledge",
  });
  const alt = findeVeraltete(notizen, 90).length;
  if (alt) out.push({
    id: "veraltet", ico: "🕸", titel: "Lange nicht angefasst", anzahl: alt,
    detail: `${alt} Notiz(en) seit 90+ Tagen unverändert`, ton: "hinweis", tab: "knowledge",
  });
  const ueber = h.hausaufgaben.filter((x) => x.ueberfaellig).length;
  if (ueber) out.push({
    id: "hausaufgaben", ico: "📚", titel: "Überfällige Hausaufgaben", anzahl: ueber,
    detail: `${ueber} überfällig — dranbleiben Richtung Note 6`, ton: "hinweis", tab: "schule",
  });
  const heute = iso(new Date());
  const faellig = (db.flashcards || []).filter((k) => k.srsFaellig && k.srsFaellig <= heute).length;
  if (faellig) out.push({
    id: "karten", ico: "🎒", titel: "Fällige Lernkarten", anzahl: faellig,
    detail: `${faellig} Karte(n) warten auf Wiederholung`, ton: "hinweis", tab: "lernen",
  });

  return out;
}

/** Sauberkeits-Score 0–100 für den Ring: je weniger Baustellen, desto höher.
 * Gewichts-Logik: Dinge mit Deadline-Druck bzw. echtem Datenverlust-Risiko wiegen
 * mehr (hausaufgaben=4: Termindruck; leer/duplikat=3: verwässern den Vault direkt;
 * verwaist=2: Wissensinseln; todos/erinnerungen/veraltet/karten=1: Pflege ohne Frist).
 * Kappe 20 pro Kategorie, damit EINE riesige Kategorie den Score nicht allein auf 0 zieht. */
export function sauberkeitsScore(befunde: AutopilotBefund[]): number {
  const gewicht: Record<string, number> = { leer: 3, todos: 1, erinnerungen: 1, verwaist: 2, duplikat: 3, veraltet: 1, hausaufgaben: 4, karten: 1 };
  const abzug = befunde.reduce((s, b) => s + Math.min(20, b.anzahl * (gewicht[b.id] ?? 2)), 0);
  return Math.max(0, Math.min(100, 100 - abzug));
}
