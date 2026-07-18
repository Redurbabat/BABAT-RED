import type { DB, PromptVorlage } from "../../../../database/schema";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 📚 RED Prompts (Blueprint AI-008) — persönliche Prompt-Bibliothek.
 * Rein lokal; die Vorlagen sind normale Texte (keine Keys/Privates).
 * Lesen über leseRedOs (Kopie), Schreiben über ros (in-place).
 * ============================================================ */

export const PROMPT_STARTER: Omit<PromptVorlage, "id">[] = [
  // Schreiben & Kommunikation
  { titel: "Zusammenfassen", text: "Fasse den folgenden Text in 5 Kernpunkten zusammen. Deutsch, präzise, keine Floskeln:\n\n", tags: ["schreiben"], favorit: false },
  { titel: "Kürzen auf die Hälfte", text: "Kürze den folgenden Text auf die Hälfte, ohne Kernaussagen zu verlieren. Gleicher Ton:\n\n", tags: ["schreiben"], favorit: false },
  { titel: "E-Mail formulieren", text: "Formuliere aus diesen Stichpunkten eine klare, höfliche E-Mail auf Deutsch (Betreff + Text):\n\n", tags: ["schreiben"], favorit: false },
  { titel: "Ton anpassen", text: "Schreibe den folgenden Text freundlicher und selbstbewusster um, ohne den Inhalt zu ändern:\n\n", tags: ["schreiben"], favorit: false },
  { titel: "Korrektur lesen", text: "Korrigiere Rechtschreibung, Grammatik und Stil im folgenden Text. Zeige nur die verbesserte Fassung:\n\n", tags: ["schreiben"], favorit: false },
  // Lernen & Verstehen
  { titel: "Erklär es einfach", text: "Erkläre das folgende Thema so, dass es ein Lehrling versteht. Nutze ein Alltagsbeispiel:\n\n", tags: ["lernen"], favorit: false },
  { titel: "Karteikarten erzeugen", text: "Erstelle aus dem folgenden Stoff 10 Karteikarten im Format 'Frage — Antwort', je eine pro Zeile:\n\n", tags: ["lernen"], favorit: false },
  { titel: "Prüfungsfragen", text: "Erzeuge 8 mögliche Prüfungsfragen zu diesem Thema, gemischt (Wissen, Verständnis, Anwendung):\n\n", tags: ["lernen"], favorit: false },
  { titel: "Eselsbrücke", text: "Gib mir eine einprägsame Eselsbrücke oder ein Merkbild für Folgendes:\n\n", tags: ["lernen"], favorit: false },
  { titel: "Analogie finden", text: "Erkläre das folgende Konzept mit einer treffenden Analogie aus dem Alltag:\n\n", tags: ["lernen"], favorit: false },
  // Denken & Entscheiden
  { titel: "Entscheidungshilfe", text: "Ich stehe vor dieser Entscheidung: … Liste Pro/Contra je Option und gib eine begründete Empfehlung.", tags: ["denken"], favorit: false },
  { titel: "Advocatus Diaboli", text: "Widersprich meiner folgenden These so scharf und fair wie möglich. Nenne die 3 stärksten Gegenargumente:\n\n", tags: ["denken"], favorit: false },
  { titel: "5-mal Warum", text: "Wende die '5-mal-Warum'-Methode auf folgendes Problem an, um die Ursache zu finden:\n\n", tags: ["denken"], favorit: false },
  { titel: "Zweite Meinung", text: "Was übersehe ich hier? Nenne blinde Flecken, Risiken und offene Fragen zu folgendem Vorhaben:\n\n", tags: ["denken"], favorit: false },
  // Planen & Produktivität
  { titel: "Aufgabe zerlegen", text: "Zerlege das folgende Ziel in konkrete, kleine erste Schritte (max. 30 Min pro Schritt):\n\n", tags: ["planen"], favorit: false },
  { titel: "Wochenplan", text: "Erstelle aus diesen Aufgaben einen realistischen Wochenplan mit Prioritäten (wichtig/dringend):\n\n", tags: ["planen"], favorit: false },
  { titel: "Meeting vorbereiten", text: "Erstelle eine kurze Agenda + 3 Leitfragen für ein Meeting zu folgendem Thema:\n\n", tags: ["planen"], favorit: false },
  // Code & Technik
  { titel: "Code-Review", text: "Prüfe diesen Code auf Bugs, Lesbarkeit und Vereinfachung. Nenne konkrete Zeilen:\n\n", tags: ["code"], favorit: false },
  { titel: "Code erklären", text: "Erkläre Schritt für Schritt, was der folgende Code tut, und wo Fallstricke lauern:\n\n", tags: ["code"], favorit: false },
  { titel: "Fehler suchen", text: "Ich bekomme diesen Fehler: … Nenne die wahrscheinlichsten Ursachen und wie ich sie prüfe.", tags: ["code"], favorit: false },
  { titel: "Refactor-Vorschlag", text: "Schlage eine sauberere, einfachere Struktur für den folgenden Code vor (mit Begründung):\n\n", tags: ["code"], favorit: false },
  // Kreativ & Elektro (RED-Kontext)
  { titel: "Ideen brainstormen", text: "Gib mir 15 unterschiedliche Ideen zu folgendem Thema — von naheliegend bis ungewöhnlich:\n\n", tags: ["kreativ"], favorit: false },
  { titel: "Schaltung erklären (CH)", text: "Erkläre die folgende Elektro-Schaltung im Schweizer NIN-Kontext verständlich, mit Sicherheitshinweis:\n\n", tags: ["elektro"], favorit: false },
  { titel: "NIN-Frage beantworten", text: "Beantworte diese Frage nach der Schweizer Niederspannungs-Installationsnorm (NIN), mit kurzer Begründung und Praxisbezug:\n\n", tags: ["elektro"], favorit: false },
  { titel: "Fehlersuche Schaltung", text: "Diese Schaltung funktioniert nicht wie erwartet: … Nenne die wahrscheinlichsten Fehlerursachen und die Prüfreihenfolge (Sicherheit zuerst).", tags: ["elektro"], favorit: false },
  { titel: "Kurmancî üben", text: "Stelle mir 5 einfache Sätze auf Kurmancî (Hawar) mit deutscher Übersetzung zum Nachsprechen:\n\n", tags: ["sprache"], favorit: false },
  // Finanzen & Alltag
  { titel: "Budget prüfen", text: "Hier sind meine monatlichen Einnahmen und Ausgaben: … Wo kann ich realistisch sparen, ohne stark zu verzichten? Nenne 3 konkrete Hebel.", tags: ["finanzen"], favorit: false },
  { titel: "Grosse Anschaffung", text: "Ich überlege, Folgendes zu kaufen: … Hilf mir zu entscheiden: brauche ich es, was kostet es über ein Jahr, welche Alternativen gibt es?", tags: ["finanzen"], favorit: false },
  // Reflexion & Gewohnheiten
  { titel: "Tagesreflexion", text: "Stell mir 3 kurze Fragen zur Reflexion meines Tages (was lief gut, was lernte ich, was mache ich morgen anders).", tags: ["reflexion"], favorit: false },
  { titel: "Gewohnheit aufbauen", text: "Ich möchte diese Gewohnheit aufbauen: … Gib mir einen winzigen ersten Schritt, einen Auslöser und eine Belohnung (Habit-Loop).", tags: ["reflexion"], favorit: false },
  { titel: "Woche planen", text: "Das sind meine Ziele und Termine dieser Woche: … Schlage einen fokussierten Wochenplan mit maximal 3 Prioritäten pro Tag vor.", tags: ["planen"], favorit: false },
];

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function lesePrompts(db: DB): PromptVorlage[] {
  const r = leseRedOs(db);
  return Array.isArray(r.prompts) ? r.prompts : [];
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function promptsInPlace(db: DB): PromptVorlage[] {
  const r = ros(db);
  if (!Array.isArray(r.prompts)) r.prompts = [];
  return r.prompts;
}

export function suchePrompts(db: DB, query: string): PromptVorlage[] {
  const q = query.trim().toLowerCase();
  const alle = lesePrompts(db);
  const gefiltert = q
    ? alle.filter((p) => p.titel.toLowerCase().includes(q) || p.text.toLowerCase().includes(q) || p.tags.some((t) => t.includes(q)))
    : alle;
  // 500er #379: Favoriten zuerst, dann meistgenutzte, dann alphabetisch
  return [...gefiltert].sort((a, b) =>
    Number(b.favorit) - Number(a.favorit)
    || (b.nutzungen ?? 0) - (a.nutzungen ?? 0)
    || a.titel.localeCompare(b.titel));
}

/* — Mutatoren — */

export function fuegePromptHinzu(p: Omit<PromptVorlage, "id">) {
  return (db: DB) => {
    promptsInPlace(db).push({ ...p, id: "pr_" + Math.random().toString(36).slice(2, 10) });
  };
}

export function importiereStarter() {
  return (db: DB) => {
    const arr = promptsInPlace(db);
    const titel = new Set(arr.map((p) => p.titel));
    for (const s of PROMPT_STARTER) {
      if (!titel.has(s.titel)) arr.push({ ...s, id: "pr_" + Math.random().toString(36).slice(2, 10) });
    }
  };
}

/** 500er #379: Nutzung zählen (beim Kopieren) — meistgenutzte steigen in der Liste. */
export function zaehlePromptNutzung(id: string) {
  return (db: DB) => {
    const p = promptsInPlace(db).find((x) => x.id === id);
    if (p) p.nutzungen = (p.nutzungen ?? 0) + 1;
  };
}

export function aktualisierePrompt(id: string, patch: Partial<Omit<PromptVorlage, "id">>) {
  return (db: DB) => {
    const p = promptsInPlace(db).find((x) => x.id === id);
    if (p) Object.assign(p, patch);
  };
}

export function loeschePrompt(id: string) {
  return (db: DB) => {
    const arr = promptsInPlace(db);
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) {
      inPapierkorb("prompt", String(arr[i].titel ?? ""), arr[i]);
      arr.splice(i, 1);
    }
  };
}

/** JSON-Import (RED-Standard): Array von Prompts, dedupe per Titel. */
export function importierePromptsJson(text: string): { mutator: (db: DB) => void; anzahl: number } {
  const roh = JSON.parse(text);
  const arr = Array.isArray(roh) ? roh : [];
  const prompts = arr
    .filter((x) => x && typeof x.titel === "string" && x.titel.trim() && typeof x.text === "string")
    .slice(0, 500)
    .map((x) => ({
      titel: String(x.titel), text: String(x.text),
      tags: Array.isArray(x.tags) ? x.tags.map(String) : [], favorit: !!x.favorit,
    }));
  if (!prompts.length) throw new Error("Keine gültigen Einträge (erwartet: Array mit titel+text)");
  const mutator = (db: DB) => {
    const drin = new Set(lesePrompts(db).map((p) => p.titel.toLowerCase()));
    for (const p of prompts) {
      const key = p.titel.toLowerCase();
      if (drin.has(key)) continue;
      drin.add(key);
      fuegePromptHinzu(p)(db);
    }
  };
  return { mutator, anzahl: prompts.length };
}
