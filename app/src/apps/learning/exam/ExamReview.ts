/* ============================================================
 * 🔁 Exam-Wiederholung + Skill-Analyse — reine Ableitung aus EINER Session
 * (Blueprint-Fragen + die im UI gesammelten Bewertungen). Kein neuer Speicher,
 * kein Duplikat: ExamService baut/bewertet, ExamAnalyse wertet den Verlauf über
 * MEHRERE Versuche aus. Dieser Helfer bündelt die SCHWACHEN Fragen EINES
 * Versuchs für einen gezielten Wiederholungslauf und zeigt die Skill-Verteilung
 * (Recall vs. Verstehen).
 * ============================================================ */
import type { ExamBlueprint, ExamEvaluation, ExamQuestion } from "./ExamService";

/** Standard-Schwelle: unter 70 % gilt eine Frage als wiederholungsbedürftig. */
export const SCHWACH_SCHWELLE = 70;

export interface SchwacheFrage {
  frage: ExamQuestion;
  score: number;
  fehlBegriffe: string[];
}

export interface SkillWert {
  skill: string;
  anzahl: number; // Fragen dieses Skills im Blueprint
  bewertet: number; // davon bereits bewertet
  schnitt: number; // Ø Punktzahl der bewerteten (0, wenn keine bewertet)
}

/** Schwächste bewertete Fragen der Session, aufsteigend nach Punktzahl.
 * Nur bewertete Fragen unter der Schwelle; unbewertete zählen NICHT als schwach. */
export function schwaechsteFragen(
  questions: ExamQuestion[],
  evaluations: Record<string, ExamEvaluation>,
  schwelle = SCHWACH_SCHWELLE,
  max = 5,
): SchwacheFrage[] {
  return questions
    .map((frage) => ({ frage, ev: evaluations[frage.id] }))
    .filter((x): x is { frage: ExamQuestion; ev: ExamEvaluation } => !!x.ev && x.ev.score < schwelle)
    .sort((a, b) => a.ev.score - b.ev.score)
    .slice(0, Math.max(0, max))
    .map((x) => ({ frage: x.frage, score: x.ev.score, fehlBegriffe: x.ev.missingTerms }));
}

/** Skill-Verteilung (z. B. Recall aus Karten, Verstehen aus Notizen).
 * Schwächster Skill zuerst, damit die UI den Fokus sofort zeigt. */
export function skillVerteilung(
  questions: ExamQuestion[],
  evaluations: Record<string, ExamEvaluation>,
): SkillWert[] {
  const map = new Map<string, { scores: number[]; total: number }>();
  for (const q of questions) {
    const eintrag = map.get(q.skill) ?? { scores: [], total: 0 };
    eintrag.total += 1;
    const ev = evaluations[q.id];
    if (ev) eintrag.scores.push(ev.score);
    map.set(q.skill, eintrag);
  }
  return [...map.entries()]
    .map(([skill, { scores, total }]) => ({
      skill,
      anzahl: total,
      bewertet: scores.length,
      schnitt: scores.length ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : 0,
    }))
    .sort((a, b) => a.schnitt - b.schnitt || b.bewertet - a.bewertet);
}

/** Die am häufigsten fehlenden Kernbegriffe über die ganze Session.
 * Zeigt, was wiederholt hängt — häufigster Begriff zuerst, dann alphabetisch. */
export function haeufigeLuecken(
  evaluations: ExamEvaluation[],
  max = 6,
): { term: string; anzahl: number }[] {
  const zaehler = new Map<string, number>();
  for (const ev of evaluations) {
    for (const term of ev.missingTerms) {
      zaehler.set(term, (zaehler.get(term) ?? 0) + 1);
    }
  }
  return [...zaehler.entries()]
    .map(([term, anzahl]) => ({ term, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl || a.term.localeCompare(b.term))
    .slice(0, Math.max(0, max));
}

/** Baut aus den schwachen Fragen einen Wiederholungs-Blueprint (Repeat-Modus).
 * Behält Fach/Meta, ersetzt nur Fragen/Titel/Zeit/Fokus — kein neuer Speicher. */
export function wiederholungsBlueprint(
  blueprint: ExamBlueprint,
  evaluations: Record<string, ExamEvaluation>,
  schwelle = SCHWACH_SCHWELLE,
): ExamBlueprint {
  const schwach = schwaechsteFragen(
    blueprint.questions,
    evaluations,
    schwelle,
    blueprint.questions.length,
  ).map((x) => x.frage);
  return {
    ...blueprint,
    title: `Wiederholung: ${blueprint.fachName}`,
    questions: schwach,
    minutes: Math.max(5, schwach.length * 4),
    focus: ["Gezielte Wiederholung", `${schwach.length} schwache Fragen`],
  };
}
