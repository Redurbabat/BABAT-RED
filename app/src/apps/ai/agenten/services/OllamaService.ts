import type { DB } from "../../../../database/schema";
import type { RedAgent } from "../data/agents";
import { CHARTA_KURZ, DOKTRIN } from "../data/doktrin";
import { persoenlichkeitPrompt } from "./PersoenlichkeitService";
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

/* Multimodale Inhalte: Text + optional Bilder (data:-URLs). Das
   OpenAI-kompatible /chat/completions akzeptiert content als Array. */
export type ContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string | ContentPart[];
}

/** Ollama erwartet content:string + images:[base64]. Wandelt Array-Inhalte um. */
function fuerOllama(messages: ChatMessage[]): unknown[] {
  return messages.map((m) => {
    if (typeof m.content === "string") return m;
    const text = m.content.filter((p): p is Extract<ContentPart, { type: "text" }> => p.type === "text").map((p) => p.text).join("\n");
    const images = m.content
      .filter((p): p is Extract<ContentPart, { type: "image_url" }> => p.type === "image_url")
      .map((p) => p.image_url.url.replace(/^data:[^,]+,/, ""));
    return images.length ? { role: m.role, content: text, images } : { role: m.role, content: text };
  });
}

export function baueSystemPrompt(agent: RedAgent, db: DB): string {
  // Doktrin = verdichtetes Betriebshandbuch aus brain/agents (data/doktrin.ts).
  const doktrin = DOKTRIN[agent.id];
  return [
    `Du bist ${agent.name} ${agent.emoji}, ein Agent im persönlichen KI-Betriebssystem BABAT RED.`,
    `Rolle: ${agent.rolle}`,
    `Deine Ziele:\n${agent.ziele.map((z) => `- ${z}`).join("\n")}`,
    `Deine Regeln:\n${agent.regeln.map((r) => `- ${r}`).join("\n")}`,
    `Arbeitsweise: ${agent.arbeitsweise}`,
    `Stil: ${agent.stil}`,
    `--- CHARTA (gilt für alle RED-Agenten) ---\n${CHARTA_KURZ}`,
    doktrin ? `--- DEIN BETRIEBSHANDBUCH (Kurzfassung${agent.handbuch ? ` von brain/agents/${agent.handbuch}` : ""}) ---\n${doktrin}` : "",
    (() => { const pp = persoenlichkeitPrompt(db); return pp ? `--- PERSÖNLICHKEIT (vom Nutzer definiert) ---\n${pp}` : ""; })(),
    `Allgemeine Regeln: Antworte IMMER auf Deutsch. Erfinde keine Daten. Bei großen Entscheidungen: Alternativen + Empfehlung, dann fragen.`,
    `\n--- KONTEXT (Gedächtnis) ---\n${baueKontext(db)}`,
  ].filter(Boolean).join("\n\n");
}

/** Header für Ollama/Bridge — fügt das optionale Bridge-Secret hinzu. */
function ollamaHeaders(secret?: string, json = false): Record<string, string> {
  const h: Record<string, string> = {};
  if (json) h["Content-Type"] = "application/json";
  if (secret) h["x-red-secret"] = secret;
  return h;
}

export async function ollamaErreichbar(url: string, secret?: string): Promise<boolean> {
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/api/tags`, { headers: ollamaHeaders(secret), signal: AbortSignal.timeout(2500) });
    return res.ok;
  } catch {
    return false;
  }
}

/** Installierte Modelle vom Ollama-Server ([] wenn nicht erreichbar). */
export async function ollamaModelle(url: string, secret?: string): Promise<string[]> {
  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/api/tags`, { headers: ollamaHeaders(secret), signal: AbortSignal.timeout(2500) });
    if (!res.ok) return [];
    const json = (await res.json()) as { models?: { name?: string }[] };
    return (json.models || []).map((m) => m.name || "").filter(Boolean);
  } catch {
    return [];
  }
}

/** Streaming-Chat: ruft onToken pro Textstück auf, liefert die Gesamtantwort. */
export async function ollamaChatStream(
  url: string,
  model: string,
  messages: ChatMessage[],
  onToken: (bisher: string) => void,
  secret?: string
): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: ollamaHeaders(secret, true),
      body: JSON.stringify({ model, messages: fuerOllama(messages), stream: true }),
    });
  } catch {
    throw new Error(
      "Ollama nicht erreichbar. Läuft es? Starte es mit gesetztem OLLAMA_ORIGINS (z.B. `OLLAMA_ORIGINS=* ollama serve`), sonst blockiert der Browser die Anfrage (CORS)."
    );
  }
  if (!res.ok || !res.body) {
    const txt = await res.text().catch(() => "");
    if (res.status === 404 && /model/i.test(txt)) throw new Error(`Modell „${model}" fehlt — hole es mit: ollama pull ${model}`);
    throw new Error(`Ollama-Fehler ${res.status}`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let puffer = "";
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    puffer += decoder.decode(value, { stream: true });
    const zeilen = puffer.split("\n");
    puffer = zeilen.pop() || "";
    for (const z of zeilen) {
      if (!z.trim()) continue;
      try {
        const j = JSON.parse(z) as { message?: { content?: string }; done?: boolean };
        if (j.message?.content) {
          text += j.message.content;
          onToken(text);
        }
      } catch {
        /* halbe Zeile — kommt mit dem nächsten Chunk */
      }
    }
  }
  if (!text.trim()) throw new Error("Leere Antwort vom Modell.");
  return text;
}

/* RED Ops: echte Token-Nutzung des letzten Aufrufs (falls der Provider sie liefert).
 * kiChat liest & resettet sie; sonst Fallback auf die chars/4-Schätzung. */
let letzteNutzung: { in: number; out: number } | null = null;
const setzeNutzung = (n: { in: number; out: number } | null) => { letzteNutzung = n; };
const holeNutzung = (): { in: number; out: number } | null => letzteNutzung;

export async function ollamaChat(url: string, model: string, messages: ChatMessage[], secret?: string): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: ollamaHeaders(secret, true),
      body: JSON.stringify({ model, messages: fuerOllama(messages), stream: false }),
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
  const json = (await res.json()) as { message?: { content?: string }; prompt_eval_count?: number; eval_count?: number };
  const antwort = json.message?.content?.trim();
  if (!antwort) throw new Error("Leere Antwort vom Modell.");
  if (typeof json.prompt_eval_count === "number" || typeof json.eval_count === "number") {
    setzeNutzung({ in: json.prompt_eval_count || 0, out: json.eval_count || 0 });
  }
  return antwort;
}

/* ============================================================
 * OpenAI-kompatibler Adapter (OpenRouter, DeepSeek, Qwen, GLM,
 * LM Studio …). Ein Adapter deckt alle Dienste ab, die den
 * /chat/completions-Standard sprechen. Schlüssel bleibt lokal.
 * ============================================================ */
export async function openaiChat(url: string, key: string, model: string, messages: ChatMessage[]): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, stream: false }),
    });
  } catch {
    throw new Error("Cloud-KI nicht erreichbar (Internet/CORS?). Tipp: OpenRouter erlaubt Browser-Anfragen zuverlässig.");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (res.status === 401) throw new Error("API-Schlüssel ungültig (401).");
    throw new Error(`Cloud-KI-Fehler ${res.status}${t ? ": " + t.slice(0, 120) : ""}`);
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } };
  const a = json.choices?.[0]?.message?.content?.trim();
  if (!a) throw new Error("Leere Antwort vom Modell.");
  if (json.usage) setzeNutzung({ in: json.usage.prompt_tokens || 0, out: json.usage.completion_tokens || 0 });
  return a;
}

export async function openaiChatStream(url: string, key: string, model: string, messages: ChatMessage[], onToken: (bisher: string) => void): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, stream: true, stream_options: { include_usage: true } }),
    });
  } catch {
    throw new Error("Cloud-KI nicht erreichbar (Internet/CORS?). Tipp: OpenRouter erlaubt Browser-Anfragen zuverlässig.");
  }
  if (!res.ok || !res.body) {
    const t = await res.text().catch(() => "");
    if (res.status === 401) throw new Error("API-Schlüssel ungültig (401).");
    throw new Error(`Cloud-KI-Fehler ${res.status}${t ? ": " + t.slice(0, 120) : ""}`);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let puffer = "", text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    puffer += dec.decode(value, { stream: true });
    const zeilen = puffer.split("\n");
    puffer = zeilen.pop() || "";
    for (const z of zeilen) {
      const t = z.trim();
      if (!t.startsWith("data:")) continue;
      const d = t.slice(5).trim();
      if (d === "[DONE]") continue;
      try {
        const j = JSON.parse(d) as { choices?: { delta?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } };
        const c = j.choices?.[0]?.delta?.content;
        if (c) { text += c; onToken(text); }
        if (j.usage) setzeNutzung({ in: j.usage.prompt_tokens || 0, out: j.usage.completion_tokens || 0 });
      } catch {
        /* halbe SSE-Zeile — kommt mit dem nächsten Chunk */
      }
    }
  }
  if (!text.trim()) throw new Error("Leere Antwort vom Modell.");
  return text;
}

/* ===== Provider-Weiche ===== */
export interface KiConfig {
  provider: "ollama" | "openai";
  url: string;
  key: string;
  model: string;
  secret: string; // Bridge-Secret (nur ollama)
}

export function kiConfig(db: DB): KiConfig {
  const r = db.redOs;
  const provider = r?.kiProvider === "openai" ? "openai" : "ollama";
  if (provider === "openai") {
    return { provider, url: r?.openaiUrl || "", key: r?.openaiKey || "", model: r?.openaiModel || "", secret: "" };
  }
  return { provider, url: r?.ollamaUrl || "http://localhost:11434", key: "", model: r?.ollamaModel || "llama3.2", secret: r?.ollamaSecret || "" };
}

/** Zentrale Chat-Funktion, die den gewählten Anbieter nutzt.
 * RED Ops: DIESER Choke-Point protokolliert jeden Aufruf (Trace + Kostenschätzung)
 * in redOs.ops — „kein Agent ohne Trace". Fehler werden mitgeloggt und neu geworfen. */
export function kiChat(db: DB, messages: ChatMessage[], onToken?: (bisher: string) => void): Promise<string> {
  const c = kiConfig(db);
  const start = Date.now();
  const inText = messages.map((m) => m.content).join(" ");
  setzeNutzung(null); // echte Provider-Usage dieses Aufrufs (falls geliefert)
  const roh = (): Promise<string> => {
    if (c.provider === "openai") {
      if (!c.url || !c.key) throw new Error("Cloud-KI: Basis-URL und API-Schlüssel fehlen (RED AI → KI-Anbieter).");
      return onToken ? openaiChatStream(c.url, c.key, c.model, messages, onToken) : openaiChat(c.url, c.key, c.model, messages);
    }
    return onToken ? ollamaChatStream(c.url, c.model, messages, onToken, c.secret) : ollamaChat(c.url, c.model, messages, c.secret);
  };
  return (async () => {
    let ok = true;
    let out = "";
    try {
      out = await roh();
      return out;
    } catch (e) {
      ok = false;
      throw e;
    } finally {
      const tok = (s: string) => Math.max(0, Math.ceil((s || "").length / 4));
      const nutzung = holeNutzung();
      void protokolliereOps({
        provider: c.provider, model: c.model || "?",
        tokensIn: nutzung?.in ?? tok(inText),
        tokensOut: nutzung?.out ?? tok(out),
        geschaetzt: !nutzung,
        ms: Date.now() - start, ok,
      });
    }
  })();
}

/** Trace-Logger (dynamischer Import, damit OllamaService leichtgewichtig bleibt). */
async function protokolliereOps(e: { provider: string; model: string; tokensIn: number; tokensOut: number; ms: number; ok: boolean; geschaetzt: boolean }) {
  try {
    const [{ protokolliereKiAufruf }, { dbStore }] = await Promise.all([
      import("../../ops/services/OpsService"),
      import("../../../../database/store"),
    ]);
    dbStore.update(protokolliereKiAufruf({ ...e, zeit: new Date().toISOString() }));
  } catch { /* Ops-Logging darf einen KI-Aufruf nie brechen */ }
}

/** Erreichbarkeit + Modell-Liste des aktiven Anbieters (für die Einstellungen). */
export async function kiErreichbar(db: DB): Promise<boolean> {
  const c = kiConfig(db);
  if (c.provider === "ollama") return ollamaErreichbar(c.url, c.secret);
  if (!c.url || !c.key) return false;
  try {
    const res = await fetch(`${c.url.replace(/\/$/, "")}/models`, { headers: { Authorization: `Bearer ${c.key}` }, signal: AbortSignal.timeout(4000) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function kiModelle(db: DB): Promise<string[]> {
  const c = kiConfig(db);
  if (c.provider === "ollama") return ollamaModelle(c.url, c.secret);
  if (!c.url || !c.key) return [];
  try {
    const res = await fetch(`${c.url.replace(/\/$/, "")}/models`, { headers: { Authorization: `Bearer ${c.key}` }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: { id?: string }[] };
    return (json.data || []).map((m) => m.id || "").filter(Boolean).slice(0, 100);
  } catch {
    return [];
  }
}

/** Vorlagen-Modus: deterministische, ehrliche Antwort ohne KI. */
export function vorlagenAntwort(agent: RedAgent, frage: string): string {
  return [
    `**${agent.emoji} ${agent.name} — Vorlagen-Modus** *(KI nicht verbunden)*`,
    ``,
    `Zu deiner Anfrage: „${frage.slice(0, 140)}${frage.length > 140 ? "…" : ""}"`,
    ``,
    `So gehe ich als ${agent.name} vor:`,
    agent.arbeitsweise,
    ``,
    `Meine Leitplanken dabei:`,
    ...agent.regeln.map((r) => `- ${r}`),
    ``,
    `👉 Verbinde eine KI unter *RED AI → KI-Anbieter* (lokal via Ollama oder ein Cloud-Modell), dann beantworte ich das inhaltlich.`,
  ].join("\n");
}

/** Zentrale Chat-Funktion: echte KI (streamend) wenn möglich, sonst Vorlagen-Modus. */
export async function chatMitAgent(
  db: DB,
  agent: RedAgent,
  verlauf: ChatMessage[],
  frage: string,
  onToken?: (bisher: string) => void,
  bilder?: string[]
): Promise<{ text: string; echteKi: boolean }> {
  const userContent: string | ContentPart[] = bilder && bilder.length
    ? [{ type: "text", text: frage || "Bitte analysiere dieses Bild." }, ...bilder.map((url) => ({ type: "image_url" as const, image_url: { url } }))]
    : frage;
  const messages: ChatMessage[] = [
    { role: "system", content: baueSystemPrompt(agent, db) },
    ...verlauf.slice(-12),
    { role: "user", content: userContent },
  ];
  try {
    const text = await kiChat(db, messages, onToken);
    return { text, echteKi: true };
  } catch (e) {
    const hinweis = e instanceof Error ? `\n\n> ⚠️ ${e.message}` : "";
    return { text: vorlagenAntwort(agent, frage) + hinweis, echteKi: false };
  }
}

/** Freie Einzel-Anfrage an die aktive KI (für Verdichtung u.ä.) — wirft bei Fehlern. */
export function ollamaEinzelAnfrage(db: DB, systemPrompt: string, frage: string): Promise<string> {
  return kiChat(db, [
    { role: "system", content: systemPrompt },
    { role: "user", content: frage },
  ]);
}
