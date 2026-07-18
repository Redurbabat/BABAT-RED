/* ============================================================
 * 📈 Exam-Analyse — Trend über die gespeicherten Mock-Exam-Ergebnisse
 * (quizVerlauf, Schlüssel `exam:<fach>`). Reine Ableitung, kein neuer
 * Speicher, kein Duplikat von summarizeExam (das wertet EINEN Versuch aus).
 * ============================================================ */
import type { QuizErgebnis } from "../../../database/schema";

/** Prozentwert eines Ergebnisses (0, wenn keine Fragen). */
export function examProzent(q: QuizErgebnis): number {
  return q.gesamt ? Math.round((q.richtig / q.gesamt) * 100) : 0;
}

/** Mock-Exam-Ergebnisse eines Fachs (newest-first, wie gespeichert). */
export function examVerlaufFuer(quizVerlauf: QuizErgebnis[], fachId: string): QuizErgebnis[] {
  const key = `exam:${fachId || "alle"}`;
  return quizVerlauf.filter((q) => q.fachId === key);
}

/** Trend über die Versuche: frühere vs. spätere Hälfte (chronologisch).
 * null bei weniger als 2 Versuchen. */
export function examTrend(verlauf: QuizErgebnis[]): { richtung: "auf" | "ab" | "gleich"; delta: number } | null {
  if (verlauf.length < 2) return null;
  const chrono = [...verlauf].reverse().map(examProzent); // gespeichert newest-first → umdrehen
  const halb = Math.max(1, Math.floor(chrono.length / 2));
  const frueh = chrono.slice(0, halb);
  const spaet = chrono.slice(chrono.length - halb);
  const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
  const delta = Math.round(avg(spaet) - avg(frueh));
  return { richtung: Math.abs(delta) < 5 ? "gleich" : delta > 0 ? "auf" : "ab", delta };
}

/** Bestwert (%) über die Versuche (0, wenn keine). */
export function examBestwert(verlauf: QuizErgebnis[]): number {
  return verlauf.length ? Math.max(...verlauf.map(examProzent)) : 0;
}

/** Durchschnitt (%) über die Versuche (0, wenn keine). */
export function examSchnitt(verlauf: QuizErgebnis[]): number {
  if (!verlauf.length) return 0;
  return Math.round(verlauf.reduce((s, q) => s + examProzent(q), 0) / verlauf.length);
}
