import type { DB, PromptVorlage } from "../../../../database/schema";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 📚 RED Prompts (Blueprint AI-008) — persönliche Prompt-Bibliothek.
 * Rein lokal; die Vorlagen sind normale Texte (keine Keys/Privates).
 * Lesen über leseRedOs (Kopie), Schreiben über ros (in-place).
 * ============================================================ */

export const PROMPT_STARTER: Omit<PromptVorlage, "id">[] = [
  { titel: "Zusammenfassen", text: "Fasse den folgenden Text in 5 Kernpunkten zusammen. Deutsch, präzise, keine Floskeln:\n\n", tags: ["schreiben"], favorit: false },
  { titel: "Erklär es einfach", text: "Erkläre das folgende Thema so, dass es ein Lehrling versteht. Nutze ein Alltagsbeispiel:\n\n", tags: ["lernen"], favorit: false },
  { titel: "Code-Review", text: "Prüfe diesen Code auf Bugs, Lesbarkeit und Vereinfachung. Nenne konkrete Zeilen:\n\n", tags: ["code"], favorit: false },
  { titel: "Entscheidungshilfe", text: "Ich stehe vor dieser Entscheidung: … Liste Pro/Contra je Option und gib eine begründete Empfehlung.", tags: ["denken"], favorit: false },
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
