import type { DB } from "../../../database/schema";
import { notizPaare } from "../lernen/services/LernenService";
import { leseRedOs } from "../../brain/wissen/services/WissenService";
import { iso } from "../../../utils/date";

/* Benannte Prüfungs-Konstanten (vorher als Magic Numbers verstreut). */
export const PASS_SCORE = 70;              // ab hier gilt die Prüfung als bestanden
export const MIN_MINUTES = 10;             // Untergrenze empfohlene Zeit
export const MAX_MINUTES = 45;             // Obergrenze empfohlene Zeit
export const MINUTES_PER_QUESTION = 4;     // grobe Zeit je Frage
export const LENGTH_BONUS = 0.12;          // Bonus für ausformulierte Antworten
export const MIN_ANSWER_LEN = 40;          // ab so vielen Zeichen gilt die Antwort als ausformuliert

export type ExamSource = "card" | "note";

export interface ExamQuestion {
  id: string;
  source: ExamSource;
  fachId: string | null;
  prompt: string;
  expected: string;
  skill: string;
  origin: string;
}

export interface ExamBlueprint {
  fachId: string;
  fachName: string;
  title: string;
  questions: ExamQuestion[];
  minutes: number;
  focus: string[];
}

export interface ExamEvaluation {
  score: number;
  label: string;
  feedback: string;
  missingTerms: string[];
  matchedTerms: string[];
}

const STOP_WORDS = new Set([
  "aber",
  "alle",
  "auch",
  "aus",
  "bei",
  "das",
  "dem",
  "den",
  "der",
  "die",
  "ein",
  "eine",
  "einer",
  "eines",
  "fuer",
  "ist",
  "mit",
  "oder",
  "und",
  "von",
  "was",
  "wie",
  "zu",
  "zum",
  "zur",
]);

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function terms(text: string): string[] {
  return [...new Set(normalize(text).split(" ").filter((term) => term.length >= 3 && !STOP_WORDS.has(term)))];
}

function nearestExamTitle(db: DB, fachId: string): string | null {
  const today = iso(new Date()); // LOKALE Tagesgrenze — Prüfungsdaten sind lokal
  const exam = (db.pruefungen || [])
    .filter((item) => item.fachId === fachId && item.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  return exam ? exam.titel : null;
}

function defaultFachId(db: DB): string {
  const next = (db.pruefungen || [])
    .filter((item) => item.date >= iso(new Date()))
    .sort((a, b) => a.date.localeCompare(b.date))[0]?.fachId;
  return next || (db.faecher || [])[0]?.id || "";
}

export function buildExamBlueprint(db: DB, fachId = defaultFachId(db), limit = 8): ExamBlueprint {
  const faecher = db.faecher || [];
  const fach = faecher.find((item) => item.id === fachId) ?? faecher[0];
  const selectedFachId = fach?.id || fachId || "";
  const fachName = fach?.name || "Alle Faecher";
  const cards = (db.flashcards || [])
    .filter((card) => !selectedFachId || card.fachId === selectedFachId)
    .filter((card) => card.front.trim() && card.back.trim());
  const notes = notizPaare(leseRedOs(db).notizen).slice(0, Math.max(0, limit - Math.min(cards.length, limit)));

  const cardQuestions: ExamQuestion[] = cards.slice(0, limit).map((card, index) => ({
    id: `card-${card.id}`,
    source: "card",
    fachId: card.fachId,
    prompt: `Erklaere: ${card.front}`,
    expected: card.back,
    skill: "Recall",
    origin: `Karte ${index + 1}`,
  }));

  const noteQuestions: ExamQuestion[] = notes.map((pair, index) => ({
    id: `note-${index}-${pair.frage}`,
    source: "note",
    fachId: selectedFachId || null,
    prompt: `Transferfrage: Was bedeutet ${pair.frage}?`,
    expected: pair.antwort,
    skill: "Verstehen",
    origin: pair.notizTitel,
  }));

  const questions = [...cardQuestions, ...noteQuestions].slice(0, limit);
  const title = nearestExamTitle(db, selectedFachId) || `Mock Exam: ${fachName}`;
  const focus = [
    questions.some((q) => q.source === "card") ? "Active Recall" : "",
    questions.some((q) => q.source === "note") ? "Notiz-Transfer" : "",
    cards.length ? `${cards.length} Karten im Fach` : "Noch wenig Kartenmaterial",
  ].filter(Boolean);

  return {
    fachId: selectedFachId,
    fachName,
    title,
    questions,
    minutes: Math.max(MIN_MINUTES, Math.min(MAX_MINUTES, questions.length * MINUTES_PER_QUESTION)),
    focus,
  };
}

export function evaluateExamAnswer(answer: string, expected: string): ExamEvaluation {
  const expectedTerms = terms(expected);
  const answerTerms = new Set(terms(answer));
  if (!answer.trim()) {
    return {
      score: 0,
      label: "Leer",
      feedback: "Keine Antwort erfasst. In der echten Pruefung zuerst eine kurze Kernidee notieren.",
      missingTerms: expectedTerms.slice(0, 6),
      matchedTerms: [],
    };
  }

  const matchedTerms = expectedTerms.filter((term) => answerTerms.has(term));
  const missingTerms = expectedTerms.filter((term) => !answerTerms.has(term)).slice(0, 6);
  const coverage = expectedTerms.length ? matchedTerms.length / expectedTerms.length : 0;
  const lengthBonus = answer.trim().length >= MIN_ANSWER_LEN ? LENGTH_BONUS : 0;
  const score = Math.max(5, Math.min(100, Math.round((coverage + lengthBonus) * 100)));
  const label = score >= 80 ? "Pruefungsreif" : score >= 55 ? "Solide" : score >= 30 ? "Luecken" : "Unsicher";
  const feedback = score >= 80
    ? "Starke Antwort. Wiederhole sie morgen aktiv, damit sie stabil bleibt."
    : score >= 55
      ? "Gute Basis. Ergaenze die fehlenden Kernbegriffe und formuliere einen klaren Pruefungssatz."
      : "Noch nicht sicher genug. Lies die Musterantwort, schreibe sie neu und wiederhole die Karte danach.";

  return { score, label, feedback, missingTerms, matchedTerms };
}

export function summarizeExam(evaluations: ExamEvaluation[]): { average: number; passed: boolean; label: string } {
  if (!evaluations.length) return { average: 0, passed: false, label: "Nicht gestartet" };
  const average = Math.round(evaluations.reduce((sum, item) => sum + item.score, 0) / evaluations.length);
  return {
    average,
    passed: average >= PASS_SCORE,
    label: average >= 85 ? "Note-6-Kurs" : average >= PASS_SCORE ? "Bestanden" : average >= 50 ? "Nacharbeiten" : "Grundlagen festigen",
  };
}
