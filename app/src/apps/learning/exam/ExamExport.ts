/* ============================================================
 * 📤 Exam-Export — Blueprint-Fragen offline mitnehmen.
 * Reine, deterministische Formatierer (keine Seiteneffekte, kein Speicher):
 * die generierten Prüfungsfragen samt Musterantwort/Skill/Herkunft als
 * Markdown (zum Ausdrucken/Lernen) oder CSV (für Anki/Tabellen). Der Download
 * selbst läuft über utils/portabel (ladeHerunter/ladeCsvHerunter) — diese Datei
 * baut nur den Inhalt, damit er testbar bleibt.
 * ============================================================ */
import type { ExamBlueprint } from "./ExamService";

/** Spaltenkopf des CSV-Exports (Kernspalten Frage/Musterantwort/Skill + Kontext). */
export const EXAM_CSV_KOPF = ["Nr", "Frage", "Musterantwort", "Skill", "Herkunft"];

/** Blueprint-Fragen als Markdown-Dokument: Titel, Meta, je Frage ein Abschnitt
 * mit Skill, Herkunft und fetter Musterantwort. Endet mit einem Zeilenumbruch. */
export function examFragenMarkdown(blueprint: ExamBlueprint): string {
  const anzahl = blueprint.questions.length;
  const zeilen: string[] = [`# ${blueprint.title}`, ""];
  zeilen.push(`_Fach: ${blueprint.fachName} · ${anzahl} ${anzahl === 1 ? "Frage" : "Fragen"} · ${blueprint.minutes} min_`);
  if (blueprint.focus.length) {
    zeilen.push("", `Fokus: ${blueprint.focus.join(", ")}`);
  }
  blueprint.questions.forEach((q, i) => {
    zeilen.push(
      "",
      `## ${i + 1}. ${q.prompt}`,
      "",
      `- Skill: ${q.skill}`,
      `- Herkunft: ${q.origin}`,
      "",
      `**Musterantwort:** ${q.expected}`,
    );
  });
  return zeilen.join("\n") + "\n";
}

/** Blueprint-Fragen als CSV-Datenzeilen (ohne Kopf — der steht in EXAM_CSV_KOPF).
 * Reihenfolge passt 1:1 zu EXAM_CSV_KOPF; das Quoten übernimmt ladeCsvHerunter. */
export function examFragenCsvZeilen(blueprint: ExamBlueprint): string[][] {
  return blueprint.questions.map((q, i) => [
    String(i + 1),
    q.prompt,
    q.expected,
    q.skill,
    q.origin,
  ]);
}

/** Sicherer Dateiname aus dem Fachnamen (slugifiziert, ASCII, ohne Umlaute).
 * Beispiel: fachName "Alle Faecher" → "mock-exam-alle-faecher.<endung>". */
export function examDateiname(blueprint: ExamBlueprint, endung: string): string {
  const slug = (blueprint.fachName || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `mock-exam${slug ? "-" + slug : ""}.${endung}`;
}
