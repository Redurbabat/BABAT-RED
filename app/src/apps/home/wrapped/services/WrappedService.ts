import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseRedOs } from "../../../brain/wissen/services/WissenService";
import { berechneGami } from "../../../learning/lernen/services/GamificationService";
import { leseArena } from "../../../learning/arena/services/ArenaService";
import { lese as leseKino } from "../../kino/services/KinoService";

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

/** Gesehene Filme/Serien im Zeitraum (rein, testbar). „alles" zählt alle
 * gesehenen, sonst nur die mit gesehenAm im Zeitraum. */
export function zaehleKinoGesehen(filme: { status: string; gesehenAm: string }[], zeitraum: Zeitraum, heute: Date): number {
  return filme.filter((f) => f.status === "gesehen" && (zeitraum === "alles" ? true : imZeitraum(f.gesehenAm, zeitraum, heute))).length;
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

  // 50-Features Welle 1: 10 weitere Rückblick-Zahlen (alle im Zeitraum, rein abgeleitet).
  const g = db.gesundheit;
  const buecherGelesen = (db.buecher || []).filter((b) => b.status === "gelesen" && imZeitraum(b.date, zeitraum, heute)).length;
  const tagebuch = (db.tagebuch || []).filter((t) => imZeitraum(t.date, zeitraum, heute)).length;
  const wasserL = Math.round((g?.wasser || []).filter((w) => imZeitraum(w.date, zeitraum, heute)).reduce((s, w) => s + w.ml, 0) / 1000);
  const schlafW = (g?.schlaf || []).filter((s) => imZeitraum(s.date, zeitraum, heute) && s.einH > 0);
  const schlafAvg = schlafW.length ? (schlafW.reduce((s, x) => s + x.einH, 0) / schlafW.length) : 0;
  const schritteSumme = (g?.schritte || []).filter((s) => imZeitraum(s.date, zeitraum, heute)).reduce((s, x) => s + x.n, 0);
  const zieleErreicht = (db.ziele || []).filter((z) => z.done && imZeitraum(z.date, zeitraum, heute)).length;
  const termine = (db.kalender || []).filter((e) => imZeitraum(e.date, zeitraum, heute)).length;
  const dokumente = (db.dokumente || []).filter((d) => imZeitraum(d.datum, zeitraum, heute)).length;
  const challengeChecks = (r.challenges || []).reduce((s, c) => s + (c.checks || []).filter((d) => imZeitraum(d, zeitraum, heute)).length, 0);
  const kontakte = (db.kontakte || []).length;
  const filmeGesehen = zaehleKinoGesehen(leseKino(), zeitraum, heute);

  const karten2: WrappedKarte[] = [
    { icon: "🧠", wert: String(notizen), label: "neue Notizen", farbe: "#aa9ab8" },
    { icon: "🎴", wert: String(karten), label: "Karteikarten gesamt", farbe: "#8fa5ae" },
    { icon: "📚", wert: String(lernTage), label: "Lern-Tage", farbe: "#8f2d38" },
    { icon: "✅", wert: String(richtig), label: "richtige Antworten", farbe: "#4ade80" },
    { icon: "🔥", wert: String(gami.streak), label: "Tage Streak (aktuell)", farbe: "#e0404d" },
    { icon: "⭐", wert: `Lvl ${gami.level}`, label: gami.titel, farbe: "#e8b339" },
    { icon: "✓", wert: String(habitChecks), label: "Gewohnheits-Haken", farbe: "#22c55e" },
    { icon: "💰", wert: `${bilanz >= 0 ? "+" : ""}${bilanz}`, label: "Finanz-Bilanz (CHF)", farbe: bilanz >= 0 ? "#4ade80" : "#f87171" },
    { icon: "🎮", wert: String(arena.highscore), label: "Arena-Highscore", farbe: "#b5675f" },
    // Welle 1 (50 Features):
    { icon: "📖", wert: String(buecherGelesen), label: "Bücher gelesen", farbe: "#c57c53" },
    { icon: "📓", wert: String(tagebuch), label: "Tagebuch-Einträge", farbe: "#a88b5b" },
    { icon: "💧", wert: wasserL ? `${wasserL} L` : "0", label: "Wasser getrunken", farbe: "#62b6cb" },
    { icon: "😴", wert: schlafAvg ? `${schlafAvg.toFixed(1)} h` : "0", label: "Schlaf im Schnitt", farbe: "#8798aa" },
    { icon: "🚶", wert: schritteSumme ? schritteSumme.toLocaleString("de-CH") : "0", label: "Schritte gesamt", farbe: "#8eaa8d" },
    { icon: "🎯", wert: String(zieleErreicht), label: "Ziele erreicht", farbe: "#dd7f6e" },
    { icon: "📅", wert: String(termine), label: "Termine", farbe: "#86aac1" },
    { icon: "📄", wert: String(dokumente), label: "Dokumente abgelegt", farbe: "#c0b8a4" },
    { icon: "🏁", wert: String(challengeChecks), label: "Challenge-Haken", farbe: "#e8b339" },
    { icon: "📇", wert: String(kontakte), label: "Kontakte", farbe: "#7d6fc9" },
    { icon: "🎬", wert: String(filmeGesehen), label: "Filme & Serien gesehen", farbe: "#e0404d" },
  ];
  return karten2.filter((k) => k.wert !== "0" || k.label.includes("Bilanz"));
}

/** Ein Satz Fazit — spielerisch, aus den stärksten Zahlen. */
export function wrappedFazit(karten: WrappedKarte[]): string {
  if (!karten.length) return "Dein RED-Kapitel beginnt gerade erst. Leg los!";
  const spitze = karten[0];
  return `Stark! Diesmal besonders: ${spitze.wert} ${spitze.label}. Weiter so. 🚀`;
}
