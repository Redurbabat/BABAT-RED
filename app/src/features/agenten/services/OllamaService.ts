import type { DB } from "../../../database/schema";
import type { RedAgent } from "../data/agents";
import { baueKontext } from "./MemoryService";

/* ============================================================
 * Lokale KI über Ollama (Datenschutz-Entscheidung des Nutzers).
 * Bewusst provider-offen gehalten: chatMitAgent() ist die einzige
 * Stelle, die das Backend kennt — ein späterer Anthropic/OpenAI-
 * Adapter braucht nur diese Datei.
 *
 * Ohne erreichbares Ollama antworten Agenten im VORLAGEN-MODUS
 * (deterministisch aus ihrer Arbeitsweise) — ehrlich gekennzeichnet.
 * ============================================================ */

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export function baueSystemPrompt(agent: RedAgent, db: DB): string {
  return [
    `Du bist ${agent.name} ${agent.emoji}, ein Agent im persönlichen KI-Betriebssystem BABAT RED.`,
    `Rolle: ${agent.rolle}`,
    `Deine Ziele:\n${agent.ziele.map((z) => `- ${z}`).join("\n")}`,
    `Deine Regeln:\n${agent.regeln.map((r) => `- ${r}`).join("\n")}`,
    `Arbeitsweise: ${agent.arbeitsweise}`,
    `Stil: ${agent.stil}`,
    `Allgemeine Regeln: Antworte IMMER auf Deutsch. Erfinde keine Daten. Bei großen Entscheidungen: Alternativen + Empfehlung, dann fragen.`,
    `\n--- KONTEXT (Gedächtnis) ---\n${baueKontext(db)}`,
  ].join("\n\n");
}

export async function ollamaErreichbar(url: string): Promise<boolean> {
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/api/tags`, { signal: AbortSignal.timeout(2500) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function ollamaChat(url: string, model: string, messages: ChatMessage[]): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages, stream: false }),
    });
  } catch {
    throw new Error(
      "Ollama nicht erreichbar. Läuft es? Starte es mit gesetztem OLLAMA_ORIGINS (z.B. `OLLAMA_ORIGINS=* ollama serve`), sonst blockiert der Browser die Anfrage (CORS)."
    );
  }
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    if (res.status === 404 && /model/i.test(txt)) throw new Error(`Modell „${model}" fehlt — hole es mit: ollama pull ${model}`);
    throw new Error(`Ollama-Fehler ${res.status}`);
  }
  const json = (await res.json()) as { message?: { content?: string } };
  const antwort = json.message?.content?.trim();
  if (!antwort) throw new Error("Leere Antwort vom Modell.");
  return antwort;
}

/** Vorlagen-Modus: deterministische, ehrliche Antwort ohne KI. */
export function vorlagenAntwort(agent: RedAgent, frage: string): string {
  return [
    `**${agent.emoji} ${agent.name} — Vorlagen-Modus** *(lokale KI nicht verbunden)*`,
    ``,
    `Zu deiner Anfrage: „${frage.slice(0, 140)}${frage.length > 140 ? "…" : ""}"`,
    ``,
    `So gehe ich als ${agent.name} vor:`,
    agent.arbeitsweise,
    ``,
    `Meine Leitplanken dabei:`,
    ...agent.regeln.map((r) => `- ${r}`),
    ``,
    `👉 Verbinde lokale KI (Ollama) in den Einstellungen unten, dann beantworte ich das inhaltlich — privat, auf deinem Gerät.`,
  ].join("\n");
}

/** Zentrale Chat-Funktion: echte KI wenn möglich, sonst Vorlagen-Modus. */
export async function chatMitAgent(
  db: DB,
  agent: RedAgent,
  verlauf: ChatMessage[],
  frage: string
): Promise<{ text: string; echteKi: boolean }> {
  const url = db.redOs?.ollamaUrl || "http://localhost:11434";
  const model = db.redOs?.ollamaModel || "llama3.2";
  const messages: ChatMessage[] = [
    { role: "system", content: baueSystemPrompt(agent, db) },
    ...verlauf.slice(-12),
    { role: "user", content: frage },
  ];
  try {
    const text = await ollamaChat(url, model, messages);
    return { text, echteKi: true };
  } catch (e) {
    const hinweis = e instanceof Error ? `\n\n> ⚠️ ${e.message}` : "";
    return { text: vorlagenAntwort(agent, frage) + hinweis, echteKi: false };
  }
}
