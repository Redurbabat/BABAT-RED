import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { berechneGami } from "../../../learning/lernen/services/GamificationService";
import { leseArena } from "../../../learning/arena/services/ArenaService";

/* ============================================================
 * 🎁 RED Wrapped — spielerischer Rückblick (rein abgeleitet, kein Speicher).
 * „Dein RED-Jahr/Monat in Zahlen": Notizen, Karten, Lern-Tage, Streak, Level,
 * Finanzen, Arena-Highscore. Zeitraum wählbar (Monat/Jahr/alles).
 * ============================================================ */

export type Zeitraum = "monat" | "jahr" | "alles";

export interface WrappedKarte { icon: string; wert: string; label: string; farbe: string }

function imZeitraum(datum: string, zeitraum: Zeitraum, heute: Date): boolean {
  if (!datum) return false;
  if (zeitraum === "alles") return true;
  const d = datum.slice(0, zeitraum === "jahr" ? 4 : 7);
  const ref = zeitraum === "jahr" ? String(heute.getFullYear()) : iso(heute).slice(0, 7);
  return d === ref;
}

export function baueWrapped(db: DB, zeitraum: Zeitraum = "jahr", heute = new Date()): WrappedKarte[] {
  const r = leseRedOs(db);
  const gami = berechneGami(db);
  const arena = leseArena(db);

  // Notizen im Zeitraum
  const notizen = (r.notizen || []).filter((n) => !n.vorlage && imZeitraum(n.erstellt, zeitraum, heute)).length;
  // Quiz-Tage & richtige Antworten
  const quiz = (r.quizVerlauf || []).filter((q) => imZeitraum(q.datum, zeitraum, heute));
  const lernTage = new Set(quiz.map((q) => q.datum.slice(0, 10))).size;
  const richtig = quiz.reduce((s, q) => s + q.richtig, 0);
  // Karten gesamt (Bestand)
  const karten = (db.flashcards || []).length;
  // Finanzen: Bilanz im Zeitraum
  let ein = 0, aus = 0;
  for (const e of db.finanzen?.eintraege || []) {
    if (!imZeitraum(e.date, zeitraum, heute)) continue;
    if (e.typ === "ein") ein += e.betrag; else aus += e.betrag;
  }
  const bilanz = Math.round(ein - aus);
  // Gewohnheiten-Checks
  const habitChecks = (db.gewohnheiten || []).reduce((s, g) => s + (g.checks || []).filter((d) => imZeitraum(d, zeitraum, heute)).length, 0);

  const karten2: WrappedKarte[] = [
    { icon: "🧠", wert: String(notizen), label: "neue Notizen", farbe: "#aa9ab8" },
    { icon: "🎴", wert: String(karten), label: "Karteikarten gesamt", farbe: "#8fa5ae" },
    { icon: "📚", wert: String(lernTage), label: "Lern-Tage", farbe: "#8d6c3c" },
    { icon: "✅", wert: String(richtig), label: "richtige Antworten", farbe: "#4ade80" },
    { icon: "🔥", wert: String(gami.streak), label: "Tage Streak (aktuell)", farbe: "#c9a76a" },
    { icon: "⭐", wert: `Lvl ${gami.level}`, label: gami.titel, farbe: "#e8b339" },
    { icon: "✓", wert: String(habitChecks), label: "Gewohnheits-Haken", farbe: "#22c55e" },
    { icon: "💰", wert: `${bilanz >= 0 ? "+" : ""}${bilanz}`, label: "Finanz-Bilanz (CHF)", farbe: bilanz >= 0 ? "#4ade80" : "#f87171" },
    { icon: "🎮", wert: String(arena.highscore), label: "Arena-Highscore", farbe: "#b5675f" },
  ];
  return karten2.filter((k) => k.wert !== "0" || k.label.includes("Bilanz"));
}

/** Ein Satz Fazit — spielerisch, aus den stärksten Zahlen. */
export function wrappedFazit(karten: WrappedKarte[]): string {
  if (!karten.length) return "Dein RED-Kapitel beginnt gerade erst. Leg los!";
  const spitze = karten[0];
  return `Stark! Diesmal besonders: ${spitze.wert} ${spitze.label}. Weiter so. 🚀`;
}
