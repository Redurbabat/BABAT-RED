import type { DB } from "../../../../database/schema";
import type { RedAgent } from "../data/agents";
import { CHARTA_KURZ, DOKTRIN } from "../data/doktrin";
import { persoenlichkeitPrompt } from "./PersoenlichkeitService";
import { baueKontext } from "./MemoryService";
import { leseConsent } from "../../../documents/datenschutz/services/ConsentService";

/** Fehler-Taxonomie am kiChat-Choke-Point: bisher waren alle Fehler generische `Error`s,
 * erkennbar nur am (deutschen) Nachrichtentext — brüchig, sobald Texte sich ändern oder
 * ein Aufrufer gezielt reagieren will (z. B. nur bei "netzwerk" retryen, nie bei "auth").
 * Jeder Provider-Adapter wirft jetzt `KiFehler` mit einer festen `art`. */
export type KiFehlerArt = "netzwerk" | "auth" | "modell" | "leer" | "ratelimit" | "unbekannt";
export class KiFehler extends Error {
  readonly art: KiFehlerArt;
  /** Bei art==="ratelimit": vom Server empfohlene Wartezeit (ms, aus Retry-After). */
  readonly retryAfterMs?: number;
  constructor(art: KiFehlerArt, message: string, retryAfterMs?: number) {
    super(message);
    this.name = "KiFehler";
    this.art = art;
    this.retryAfterMs = retryAfterMs;
  }
}

/** HTTP-Status, die transient sind (Rate-Limit/Überlast) und wiederholt werden dürfen —
 * 429 (Too Many Requests), 503 (Service Unavailable), 529 (Anthropic overloaded). */
export function istRatelimitStatus(status: number): boolean {
  return status === 429 || status === 503 || status === 529;
}

/** `Retry-After` (Sekunden ODER HTTP-Datum) → Millisekunden, sonst undefined. */
export function parseRetryAfter(res: Response): number | undefined {
  const h = res.headers.get("retry-after");
  if (!h) return undefined;
  const sek = Number(h.trim());
  if (Number.isFinite(sek)) return Math.max(0, sek * 1000);
  const ts = Date.parse(h);
  return Number.isFinite(ts) ? Math.max(0, ts - Date.now()) : undefined;
}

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

/** Ollama erwartet content:string + images:[base64]. Wandelt Array-Inhalte um.
 * Exportiert, damit die additive Tool-Calling-Schicht (toolcall/ToolChat) dieselbe
 * Nachrichten-Konvertierung nutzt statt sie zu duplizieren (REGEL 6). */
export function fuerOllama(messages: ChatMessage[]): unknown[] {
  return messages.map((m) => {
    if (typeof m.content === "string") return m;
    const text = m.content.filter((p): p is Extract<ContentPart, { type: "text" }> => p.type === "text").map((p) => p.text).join("\n");
    const images = m.content
      .filter((p): p is Extract<ContentPart, { type: "image_url" }> => p.type === "image_url")
      .map((p) => p.image_url.url.replace(/^data:[^,]+,/, ""));
    return images.length ? { role: m.role, content: text, images } : { role: m.role, content: text };
  });
}

/** `frage` (optional): die aktuelle Nutzeranfrage — wenn bekannt, wählt baueKontext()
 * relevante statt ALLER Langzeit-Fakten aus (RAG-artige Auswahl, siehe MemoryService).
 * Planner-/Rat-/Builder-Aufrufe ohne konkrete Frage lassen es weg (unverändertes Verhalten). */
export function baueSystemPrompt(agent: RedAgent, db: DB, frage?: string): string {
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
    `\n--- KONTEXT (Gedächtnis) ---\n${baueKontext(db, frage)}`,
  ].filter(Boolean).join("\n\n");
}

/** Header für Ollama/Bridge — fügt das optionale Bridge-Secret hinzu.
 * Exportiert für die additive Tool-Calling-Schicht (toolcall/ToolChat). */
export function ollamaHeaders(secret?: string, json = false): Record<string, string> {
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
  secret?: string,
  signal?: AbortSignal
): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: ollamaHeaders(secret, true),
      body: JSON.stringify({ model, messages: fuerOllama(messages), stream: true }),
      signal,
    });
  } catch (e) {
    if (istAbbruch(e)) throw e;
    throw new KiFehler(
      "netzwerk",
      "Ollama nicht erreichbar. Läuft es? Starte es mit gesetztem OLLAMA_ORIGINS (z.B. `OLLAMA_ORIGINS=* ollama serve`), sonst blockiert der Browser die Anfrage (CORS)."
    );
  }
  if (!res.ok || !res.body) {
    const txt = await res.text().catch(() => "");
    if (res.status === 404 && /model/i.test(txt)) throw new KiFehler("modell", `Modell „${model}" fehlt — hole es mit: ollama pull ${model}`);
    if (istRatelimitStatus(res.status)) throw new KiFehler("ratelimit", `Ollama überlastet (${res.status}) — kurz warten.`, parseRetryAfter(res));
    throw new KiFehler("unbekannt", `Ollama-Fehler ${res.status}`);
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
  if (!text.trim()) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  return text;
}

/* RED Ops: echte Token-Nutzung eines Aufrufs (falls der Provider sie liefert).
 * FRÜHER ein Modul-globaler Einzel-Slot (`letzteNutzung`) — der wurde von NEBENLÄUFIGEN
 * kiChat-Aufrufen (z. B. RED CEO/Rat via Promise.all) überschrieben → falsche Token-
 * Attribution. Jetzt: jeder Adapter meldet seine Usage über einen optionalen `onUsage`-
 * Callback, den der jeweilige Aufrufer (kiChat) pro Aufruf lokal bindet (race-frei). */
export type UsageCb = (u: { in: number; out: number }) => void;

export async function ollamaChat(url: string, model: string, messages: ChatMessage[], secret?: string, signal?: AbortSignal, onUsage?: UsageCb): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: ollamaHeaders(secret, true),
      body: JSON.stringify({ model, messages: fuerOllama(messages), stream: false }),
      signal,
    });
  } catch (e) {
    if (istAbbruch(e)) throw e;
    throw new KiFehler(
      "netzwerk",
      "Ollama nicht erreichbar. Läuft es? Starte es mit gesetztem OLLAMA_ORIGINS (z.B. `OLLAMA_ORIGINS=* ollama serve`), sonst blockiert der Browser die Anfrage (CORS)."
    );
  }
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    if (res.status === 404 && /model/i.test(txt)) throw new KiFehler("modell", `Modell „${model}" fehlt — hole es mit: ollama pull ${model}`);
    if (istRatelimitStatus(res.status)) throw new KiFehler("ratelimit", `Ollama überlastet (${res.status}) — kurz warten.`, parseRetryAfter(res));
    throw new KiFehler("unbekannt", `Ollama-Fehler ${res.status}`);
  }
  const json = (await res.json()) as { message?: { content?: string }; prompt_eval_count?: number; eval_count?: number };
  const antwort = json.message?.content?.trim();
  if (!antwort) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  if (typeof json.prompt_eval_count === "number" || typeof json.eval_count === "number") {
    onUsage?.({ in: json.prompt_eval_count || 0, out: json.eval_count || 0 });
  }
  return antwort;
}

/* ============================================================
 * OpenAI-kompatibler Adapter (OpenRouter, DeepSeek, Qwen, GLM,
 * LM Studio …). Ein Adapter deckt alle Dienste ab, die den
 * /chat/completions-Standard sprechen. Schlüssel bleibt lokal.
 * ============================================================ */
export async function openaiChat(url: string, key: string, model: string, messages: ChatMessage[], signal?: AbortSignal, onUsage?: UsageCb): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, stream: false }),
      signal,
    });
  } catch (e) {
    if (istAbbruch(e)) throw e;
    throw new KiFehler("netzwerk", "Cloud-KI nicht erreichbar (Internet/CORS?). Tipp: OpenRouter erlaubt Browser-Anfragen zuverlässig.");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (res.status === 401) throw new KiFehler("auth", "API-Schlüssel ungültig (401).");
    if (istRatelimitStatus(res.status)) throw new KiFehler("ratelimit", `Cloud-KI Rate-Limit/Überlast (${res.status}) — kurz warten.`, parseRetryAfter(res));
    throw new KiFehler("unbekannt", `Cloud-KI-Fehler ${res.status}${t ? ": " + t.slice(0, 120) : ""}`);
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } };
  const a = json.choices?.[0]?.message?.content?.trim();
  if (!a) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  if (json.usage) onUsage?.({ in: json.usage.prompt_tokens || 0, out: json.usage.completion_tokens || 0 });
  return a;
}

export async function openaiChatStream(url: string, key: string, model: string, messages: ChatMessage[], onToken: (bisher: string) => void, signal?: AbortSignal, onUsage?: UsageCb): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, stream: true, stream_options: { include_usage: true } }),
      signal,
    });
  } catch (e) {
    if (istAbbruch(e)) throw e;
    throw new KiFehler("netzwerk", "Cloud-KI nicht erreichbar (Internet/CORS?). Tipp: OpenRouter erlaubt Browser-Anfragen zuverlässig.");
  }
  if (!res.ok || !res.body) {
    const t = await res.text().catch(() => "");
    if (res.status === 401) throw new KiFehler("auth", "API-Schlüssel ungültig (401).");
    if (istRatelimitStatus(res.status)) throw new KiFehler("ratelimit", `Cloud-KI Rate-Limit/Überlast (${res.status}) — kurz warten.`, parseRetryAfter(res));
    throw new KiFehler("unbekannt", `Cloud-KI-Fehler ${res.status}${t ? ": " + t.slice(0, 120) : ""}`);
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
        if (j.usage) onUsage?.({ in: j.usage.prompt_tokens || 0, out: j.usage.completion_tokens || 0 });
      } catch {
        /* halbe SSE-Zeile — kommt mit dem nächsten Chunk */
      }
    }
  }
  if (!text.trim()) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  return text;
}

/* ============================================================
 * Anthropic-Adapter (Claude, /v1/messages).
 * Idee/Provider-Architektur inspiriert von „free-claude-code" (MIT,
 * Alishahryar1) — dort ein Python-Proxy; hier NEU in TS, rein im Browser,
 * ohne Server (Local-First-Boden). Anthropic spricht ein anderes Protokoll
 * als OpenAI: System-Prompt getrennt (Top-Level `system`), messages nur
 * user/assistant, Antwort in content[]-Blöcken, Auth per x-api-key.
 * Direkt-aus-dem-Browser via anthropic-dangerous-direct-browser-access.
 * ============================================================ */
const ANTHROPIC_VERSION = "2023-06-01";

export function anthropicHeaders(key: string): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "x-api-key": key,
    "anthropic-version": ANTHROPIC_VERSION,
    "anthropic-dangerous-direct-browser-access": "true",
  };
}

/** Wandelt ChatMessage[] ins Anthropic-Format: system extrahiert, Bilder als base64-Blöcke.
 * Exportiert für die additive Tool-Calling-Schicht (toolcall/ToolChat). */
export function fuerAnthropic(messages: ChatMessage[]): { system: string; messages: { role: "user" | "assistant"; content: unknown }[] } {
  const sys: string[] = [];
  const out: { role: "user" | "assistant"; content: unknown }[] = [];
  for (const m of messages) {
    if (m.role === "system") {
      sys.push(typeof m.content === "string" ? m.content : m.content.filter((p): p is Extract<ContentPart, { type: "text" }> => p.type === "text").map((p) => p.text).join("\n"));
      continue;
    }
    if (typeof m.content === "string") { out.push({ role: m.role, content: m.content }); continue; }
    const bloecke = m.content.map((p) => {
      if (p.type === "text") return { type: "text", text: p.text };
      const mt = p.image_url.url.match(/^data:([^;]+);base64,(.*)$/);
      return mt
        ? { type: "image", source: { type: "base64", media_type: mt[1], data: mt[2] } }
        : { type: "image", source: { type: "url", url: p.image_url.url } };
    });
    out.push({ role: m.role, content: bloecke });
  }
  return { system: sys.join("\n\n"), messages: out };
}

const ANTHROPIC_MAX_TOKENS = 4096;

export async function anthropicChat(url: string, key: string, model: string, messages: ChatMessage[], signal?: AbortSignal, onUsage?: UsageCb): Promise<string> {
  const { system, messages: msgs } = fuerAnthropic(messages);
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/v1/messages`, {
      method: "POST",
      headers: anthropicHeaders(key),
      body: JSON.stringify({ model, max_tokens: ANTHROPIC_MAX_TOKENS, system: system || undefined, messages: msgs, stream: false }),
      signal,
    });
  } catch (e) {
    if (istAbbruch(e)) throw e;
    throw new KiFehler("netzwerk", "Claude (Anthropic) nicht erreichbar (Internet/CORS?). Prüfe deinen Key und dass api.anthropic.com erreichbar ist.");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (res.status === 401) throw new KiFehler("auth", "Anthropic-Schlüssel ungültig (401).");
    if (istRatelimitStatus(res.status)) throw new KiFehler("ratelimit", `Claude Rate-Limit/Überlast (${res.status}) — kurz warten.`, parseRetryAfter(res));
    throw new KiFehler("unbekannt", `Claude-Fehler ${res.status}${t ? ": " + t.slice(0, 140) : ""}`);
  }
  const json = (await res.json()) as { content?: { type?: string; text?: string }[]; usage?: { input_tokens?: number; output_tokens?: number } };
  const a = (json.content || []).filter((b) => b.type === "text").map((b) => b.text || "").join("").trim();
  if (!a) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  if (json.usage) onUsage?.({ in: json.usage.input_tokens || 0, out: json.usage.output_tokens || 0 });
  return a;
}

export async function anthropicChatStream(url: string, key: string, model: string, messages: ChatMessage[], onToken: (bisher: string) => void, signal?: AbortSignal, onUsage?: UsageCb): Promise<string> {
  const { system, messages: msgs } = fuerAnthropic(messages);
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/v1/messages`, {
      method: "POST",
      headers: anthropicHeaders(key),
      body: JSON.stringify({ model, max_tokens: ANTHROPIC_MAX_TOKENS, system: system || undefined, messages: msgs, stream: true }),
      signal,
    });
  } catch (e) {
    if (istAbbruch(e)) throw e;
    throw new KiFehler("netzwerk", "Claude (Anthropic) nicht erreichbar (Internet/CORS?). Prüfe deinen Key und dass api.anthropic.com erreichbar ist.");
  }
  if (!res.ok || !res.body) {
    const t = await res.text().catch(() => "");
    if (res.status === 401) throw new KiFehler("auth", "Anthropic-Schlüssel ungültig (401).");
    if (istRatelimitStatus(res.status)) throw new KiFehler("ratelimit", `Claude Rate-Limit/Überlast (${res.status}) — kurz warten.`, parseRetryAfter(res));
    throw new KiFehler("unbekannt", `Claude-Fehler ${res.status}${t ? ": " + t.slice(0, 140) : ""}`);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let puffer = "", text = "", tokIn = 0, tokOut = 0;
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
      if (!d || d === "[DONE]") continue;
      try {
        const j = JSON.parse(d) as {
          type?: string;
          delta?: { type?: string; text?: string };
          message?: { usage?: { input_tokens?: number } };
          usage?: { output_tokens?: number };
        };
        if (j.type === "content_block_delta" && j.delta?.type === "text_delta" && j.delta.text) {
          text += j.delta.text;
          onToken(text);
        }
        if (j.type === "message_start" && j.message?.usage?.input_tokens) tokIn = j.message.usage.input_tokens;
        if (j.type === "message_delta" && j.usage?.output_tokens) tokOut = j.usage.output_tokens;
      } catch {
        /* halbe SSE-Zeile — kommt mit dem nächsten Chunk */
      }
    }
  }
  if (!text.trim()) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  if (tokIn || tokOut) onUsage?.({ in: tokIn, out: tokOut });
  return text;
}

/* ===== Provider-Weiche ===== */
export interface KiConfig {
  provider: "ollama" | "openai" | "anthropic";
  url: string;
  key: string;
  model: string;
  secret: string; // Bridge-Secret (nur ollama)
}

export function kiConfig(db: DB): KiConfig {
  const r = db.redOs;
  const provider = r?.kiProvider === "openai" ? "openai" : r?.kiProvider === "anthropic" ? "anthropic" : "ollama";
  if (provider === "anthropic") {
    return { provider, url: r?.anthropicUrl || "https://api.anthropic.com", key: r?.anthropicKey || "", model: r?.anthropicModel || "claude-opus-4-8", secret: "" };
  }
  if (provider === "openai") {
    return { provider, url: r?.openaiUrl || "", key: r?.openaiKey || "", model: r?.openaiModel || "", secret: "" };
  }
  return { provider, url: r?.ollamaUrl || "http://localhost:11434", key: "", model: r?.ollamaModel || "llama3.2", secret: r?.ollamaSecret || "" };
}

/* Netzwerk-Fehler (Fetch schlug fehl, bevor eine Antwort ankam — nicht 4xx/leer/Modell-
 * Fehler) sind transient und dürfen wiederholt werden — erkennbar an `KiFehler.art ===
 * "netzwerk"`, robust gegen Textänderungen (vorher: brüchiger Regex auf die deutsche
 * Fehlermeldung). Alles andere (401, leere Antwort, Modell fehlt) ist deterministisch
 * falsch und ein Retry würde nur Zeit/Kosten verschwenden. */
export function istTransienterNetzfehler(e: unknown): boolean {
  return e instanceof KiFehler && e.art === "netzwerk";
}

/** Wiederholbar = transienter Netzwerkfehler ODER Rate-Limit/Überlast (429/503/529).
 * NICHT wiederholbar: 401 (auth), leere Antwort, fehlendes Modell — deterministisch falsch. */
export function istWiederholbar(e: unknown): boolean {
  return e instanceof KiFehler && (e.art === "netzwerk" || e.art === "ratelimit");
}

/** Vom Nutzer abgebrochene Anfrage (AbortController → „⏹ Stopp"). Das ist KEIN echter
 * Fehler: der Aufrufer soll das bereits gestreamte Teilergebnis behalten und NICHT in
 * den Vorlagen-Modus fallen. Robust gegen Browser-Unterschiede (DOMException vs. Error,
 * jeweils `name === "AbortError"`). */
export function istAbbruch(e: unknown): boolean {
  return !!e && typeof e === "object" && (e as { name?: string }).name === "AbortError";
}

const wartezeit = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Obergrenze für einen honorierten Retry-After — ein Browser-Tab soll nicht ewig warten. */
const RETRY_AFTER_MAX_MS = 15_000;

/** Wiederholt eine transiente Netzwerk-Anfrage mit Backoff (0.5s/1.5s). Bricht sofort ab,
 * sobald `warGestreamt()` wahr wird — ein Retry darf einen bereits gestarteten Stream
 * nicht duplizieren, dann zählt nur noch der ursprüngliche Fehler. */
export async function mitRetry<T>(versuch: () => Promise<T>, warGestreamt: () => boolean, maxVersuche = 3): Promise<T> {
  for (let i = 1; i <= maxVersuche; i++) {
    try {
      return await versuch();
    } catch (e) {
      if (warGestreamt() || i === maxVersuche || !istWiederholbar(e)) throw e;
      // Rate-Limit/Überlast: den vom Server empfohlenen Retry-After honorieren (gekappt,
      // damit ein Browser-Tab nicht ewig hängt); sonst etwas mehr Luft als ein Netz-Wackler.
      const rl = e instanceof KiFehler && e.art === "ratelimit" ? e : null;
      const wartMs = rl?.retryAfterMs != null
        ? Math.min(rl.retryAfterMs, RETRY_AFTER_MAX_MS)
        : rl ? (i === 1 ? 1500 : 4000) : (i === 1 ? 500 : 1500);
      await wartezeit(wartMs);
    }
  }
  throw new Error("unerreichbar"); // nie erreicht (Schleife wirft oder gibt zurück)
}

/** Zentrale Chat-Funktion, die den gewählten Anbieter nutzt.
 * RED Ops: DIESER Choke-Point protokolliert jeden Aufruf (Trace + Kostenschätzung)
 * in redOs.ops — „kein Agent ohne Trace". Fehler werden mitgeloggt und neu geworfen.
 * Transiente Netzwerkfehler (Verbindung brach ab, bevor Daten kamen) werden bis zu
 * 2× mit Backoff wiederholt — ein einzelner Wackler killt nicht den ganzen Aufruf. */
export function kiChat(db: DB, messages: ChatMessage[], onToken?: (bisher: string) => void, signal?: AbortSignal): Promise<string> {
  const c = kiConfig(db);
  // 🛡 Datenschutz-Master-Schalter (aiExtern): "Ist er aus, verlässt gar nichts das
  // Gerät für eine externe KI" (Datenschutz-Center). Lokales Ollama bleibt erlaubt.
  if (c.provider !== "ollama" && !leseConsent(db).aiExtern) {
    return Promise.reject(new KiFehler("auth", "Externe KI ist im Datenschutz-Center deaktiviert (Master-Schalter aiExtern). Lokale KI (Ollama) bleibt möglich."));
  }
  const start = Date.now();
  const inText = messages.map((m) => m.content).join(" ");
  // Per-Aufruf-Usage-Slot (kein Modul-Global) — race-frei bei nebenläufigen Aufrufen.
  // Holder-Objekt statt `let`, damit TS die Closure-Zuweisung nicht wegnarrowt.
  const usage: { wert: { in: number; out: number } | null } = { wert: null };
  const onUsage: UsageCb = (u) => { usage.wert = u; };
  let gestreamt = false;
  const gewrapptesOnToken = onToken ? (bisher: string) => { gestreamt = true; onToken(bisher); } : undefined;
  const roh = (): Promise<string> => {
    if (c.provider === "anthropic") {
      if (!c.key) throw new KiFehler("auth", "Claude (Anthropic): API-Schlüssel fehlt (RED AI → KI-Anbieter).");
      return gewrapptesOnToken ? anthropicChatStream(c.url, c.key, c.model, messages, gewrapptesOnToken, signal, onUsage) : anthropicChat(c.url, c.key, c.model, messages, signal, onUsage);
    }
    if (c.provider === "openai") {
      if (!c.url || !c.key) throw new KiFehler("auth", "Cloud-KI: Basis-URL und API-Schlüssel fehlen (RED AI → KI-Anbieter).");
      return gewrapptesOnToken ? openaiChatStream(c.url, c.key, c.model, messages, gewrapptesOnToken, signal, onUsage) : openaiChat(c.url, c.key, c.model, messages, signal, onUsage);
    }
    return gewrapptesOnToken ? ollamaChatStream(c.url, c.model, messages, gewrapptesOnToken, c.secret, signal) : ollamaChat(c.url, c.model, messages, c.secret, signal, onUsage);
  };
  return (async () => {
    let ok = true;
    let out = "";
    let fehlerArt: string | undefined;
    try {
      out = await mitRetry(roh, () => gestreamt);
      return out;
    } catch (e) {
      ok = false;
      fehlerArt = e instanceof KiFehler ? e.art : "unbekannt";
      throw e;
    } finally {
      const tok = (s: string) => Math.max(0, Math.ceil((s || "").length / 4));
      const nutzung = usage.wert;
      void protokolliereOps({
        provider: c.provider, model: c.model || "?",
        tokensIn: nutzung?.in ?? tok(inText),
        tokensOut: nutzung?.out ?? tok(out),
        geschaetzt: !nutzung,
        ms: Date.now() - start, ok, fehlerArt,
      });
    }
  })();
}

/** Trace-Logger (dynamischer Import, damit OllamaService leichtgewichtig bleibt). */
async function protokolliereOps(e: { provider: string; model: string; tokensIn: number; tokensOut: number; ms: number; ok: boolean; geschaetzt: boolean; fehlerArt?: string }) {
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
  if (!c.key) return false;
  if (c.provider === "anthropic") {
    try {
      const res = await fetch(`${c.url.replace(/\/$/, "")}/v1/models`, { headers: anthropicHeaders(c.key), signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch {
      return false;
    }
  }
  if (!c.url) return false;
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
  if (!c.key) return [];
  if (c.provider === "anthropic") {
    try {
      const res = await fetch(`${c.url.replace(/\/$/, "")}/v1/models`, { headers: anthropicHeaders(c.key), signal: AbortSignal.timeout(5000) });
      if (!res.ok) return [];
      const json = (await res.json()) as { data?: { id?: string }[] };
      return (json.data || []).map((m) => m.id || "").filter(Boolean).slice(0, 100);
    } catch {
      return [];
    }
  }
  if (!c.url) return [];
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
  bilder?: string[],
  signal?: AbortSignal,
  /** Optionaler Zusatz-Kontext (z. B. relevante Wissens-Notizen, RAG). Additiv:
   * fehlt er, verhält sich der Chat wie zuvor. Wird als eigene System-Nachricht
   * unmittelbar nach dem Agenten-System-Prompt eingespeist. Nur nicht-privates
   * Wissen — der Aufrufer stellt das sicher (redOs.notizen). */
  zusatzKontext?: string
): Promise<{ text: string; echteKi: boolean }> {
  const userContent: string | ContentPart[] = bilder && bilder.length
    ? [{ type: "text", text: frage || "Bitte analysiere dieses Bild." }, ...bilder.map((url) => ({ type: "image_url" as const, image_url: { url } }))]
    : frage;
  const messages: ChatMessage[] = [
    { role: "system", content: baueSystemPrompt(agent, db, frage) },
    ...(zusatzKontext && zusatzKontext.trim()
      ? [{ role: "system" as const, content: `--- RELEVANTES WISSEN (aus deinen Notizen) ---\n${zusatzKontext.trim()}\n\nNutze dieses Wissen, wenn es zur Frage passt; erfinde nichts dazu.` }]
      : []),
    ...verlauf.slice(-12),
    { role: "user", content: userContent },
  ];
  try {
    const text = await kiChat(db, messages, onToken, signal);
    return { text, echteKi: true };
  } catch (e) {
    if (istAbbruch(e)) throw e; // Nutzer-Abbruch (⏹ Stopp): Aufrufer behält das Teilergebnis, kein Vorlagen-Fallback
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

/* ============================================================
 * 🛠 Function-Calling (echtes Tool-Use, additiv & rückwärtskompatibel).
 * Nicht gestreamt. Gibt Text UND vorgeschlagene Werkzeug-Aufrufe zurück —
 * AUSGEFÜHRT WIRD NICHTS: die View zeigt Bestätigungskarten, erst ein Klick
 * ruft den Mutator (redTools.ts). Provider-tools werden vom Aufrufer im
 * passenden Format übergeben (toolsFuerProvider). Ops-Trace greift wie bei kiChat.
 * ============================================================ */
export interface ToolAufruf { id?: string; name: string; args: Record<string, unknown> }
export interface ToolAntwort { text: string; toolCalls: ToolAufruf[] }

function parseArgs(roh: unknown): Record<string, unknown> {
  if (roh && typeof roh === "object") return roh as Record<string, unknown>;
  if (typeof roh === "string") { try { const o = JSON.parse(roh); return o && typeof o === "object" ? o : {}; } catch { return {}; } }
  return {};
}

export function kiChatMitTools(db: DB, messages: ChatMessage[], tools: unknown[], signal?: AbortSignal): Promise<ToolAntwort> {
  const c = kiConfig(db);
  // 🛡 Datenschutz-Master-Schalter (aiExtern): "Ist er aus, verlässt gar nichts das
  // Gerät für eine externe KI" (Datenschutz-Center). Lokales Ollama bleibt erlaubt.
  if (c.provider !== "ollama" && !leseConsent(db).aiExtern) {
    return Promise.reject(new KiFehler("auth", "Externe KI ist im Datenschutz-Center deaktiviert (Master-Schalter aiExtern). Lokale KI (Ollama) bleibt möglich."));
  }
  const start = Date.now();
  const inText = messages.map((m) => m.content).join(" ");
  const usage: { wert: { in: number; out: number } | null } = { wert: null };
  const onUsage: UsageCb = (u) => { usage.wert = u; };
  const roh = (): Promise<ToolAntwort> => {
    if (c.provider === "anthropic") {
      if (!c.key) throw new KiFehler("auth", "Claude (Anthropic): API-Schlüssel fehlt (RED AI → KI-Anbieter).");
      return anthropicChatTools(c.url, c.key, c.model, messages, tools, signal, onUsage);
    }
    if (c.provider === "openai") {
      if (!c.url || !c.key) throw new KiFehler("auth", "Cloud-KI: Basis-URL und API-Schlüssel fehlen (RED AI → KI-Anbieter).");
      return openaiChatTools(c.url, c.key, c.model, messages, tools, signal, onUsage);
    }
    return ollamaChatTools(c.url, c.model, messages, tools, c.secret, signal, onUsage);
  };
  return (async () => {
    let ok = true;
    let out: ToolAntwort = { text: "", toolCalls: [] };
    let fehlerArt: string | undefined;
    try { out = await mitRetry(roh, () => false); return out; }
    catch (e) { ok = false; fehlerArt = e instanceof KiFehler ? e.art : "unbekannt"; throw e; }
    finally {
      const tok = (s: string) => Math.max(0, Math.ceil((s || "").length / 4));
      const nutzung = usage.wert;
      void protokolliereOps({
        provider: c.provider, model: c.model || "?",
        tokensIn: nutzung?.in ?? tok(inText), tokensOut: nutzung?.out ?? tok(out.text),
        geschaetzt: !nutzung, ms: Date.now() - start, ok, fehlerArt,
      });
    }
  })();
}

async function openaiChatTools(url: string, key: string, model: string, messages: ChatMessage[], tools: unknown[], signal?: AbortSignal, onUsage?: UsageCb): Promise<ToolAntwort> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, tools, tool_choice: "auto", stream: false }),
      signal,
    });
  } catch (e) {
    if (istAbbruch(e)) throw e;
    throw new KiFehler("netzwerk", "Cloud-KI nicht erreichbar (Internet/CORS?).");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (res.status === 401) throw new KiFehler("auth", "API-Schlüssel ungültig (401).");
    throw new KiFehler("unbekannt", `Cloud-KI-Fehler ${res.status}${t ? ": " + t.slice(0, 120) : ""}`);
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string; tool_calls?: { id?: string; function?: { name?: string; arguments?: unknown } }[] } }[]; usage?: { prompt_tokens?: number; completion_tokens?: number } };
  const msg = json.choices?.[0]?.message;
  const text = (msg?.content || "").trim();
  const toolCalls = (msg?.tool_calls || []).map((tc) => ({ id: tc.id, name: tc.function?.name || "", args: parseArgs(tc.function?.arguments) })).filter((t) => t.name);
  if (!text && !toolCalls.length) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  if (json.usage) onUsage?.({ in: json.usage.prompt_tokens || 0, out: json.usage.completion_tokens || 0 });
  return { text, toolCalls };
}

async function anthropicChatTools(url: string, key: string, model: string, messages: ChatMessage[], tools: unknown[], signal?: AbortSignal, onUsage?: UsageCb): Promise<ToolAntwort> {
  const { system, messages: msgs } = fuerAnthropic(messages);
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/v1/messages`, {
      method: "POST",
      headers: anthropicHeaders(key),
      body: JSON.stringify({ model, max_tokens: ANTHROPIC_MAX_TOKENS, system: system || undefined, messages: msgs, tools, stream: false }),
      signal,
    });
  } catch (e) {
    if (istAbbruch(e)) throw e;
    throw new KiFehler("netzwerk", "Claude (Anthropic) nicht erreichbar (Internet/CORS?).");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (res.status === 401) throw new KiFehler("auth", "Anthropic-Schlüssel ungültig (401).");
    throw new KiFehler("unbekannt", `Claude-Fehler ${res.status}${t ? ": " + t.slice(0, 140) : ""}`);
  }
  const json = (await res.json()) as { content?: { type?: string; text?: string; name?: string; input?: unknown }[]; usage?: { input_tokens?: number; output_tokens?: number } };
  const text = (json.content || []).filter((b) => b.type === "text").map((b) => b.text || "").join("").trim();
  const toolCalls = (json.content || []).filter((b) => b.type === "tool_use").map((b) => ({ name: b.name || "", args: parseArgs(b.input) })).filter((t) => t.name);
  if (!text && !toolCalls.length) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  if (json.usage) onUsage?.({ in: json.usage.input_tokens || 0, out: json.usage.output_tokens || 0 });
  return { text, toolCalls };
}

async function ollamaChatTools(url: string, model: string, messages: ChatMessage[], tools: unknown[], secret?: string, signal?: AbortSignal, onUsage?: UsageCb): Promise<ToolAntwort> {
  let res: Response;
  try {
    res = await fetch(`${url.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: ollamaHeaders(secret, true),
      body: JSON.stringify({ model, messages: fuerOllama(messages), tools, stream: false }),
      signal,
    });
  } catch (e) {
    if (istAbbruch(e)) throw e;
    throw new KiFehler("netzwerk", "Ollama nicht erreichbar (CORS/OLLAMA_ORIGINS?).");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (res.status === 404 && /model/i.test(t)) throw new KiFehler("modell", `Modell „${model}" fehlt — hole es mit: ollama pull ${model}`);
    throw new KiFehler("unbekannt", `Ollama-Fehler ${res.status}`);
  }
  const json = (await res.json()) as { message?: { content?: string; tool_calls?: { function?: { name?: string; arguments?: unknown } }[] }; prompt_eval_count?: number; eval_count?: number };
  const text = (json.message?.content || "").trim();
  const toolCalls = (json.message?.tool_calls || []).map((tc) => ({ name: tc.function?.name || "", args: parseArgs(tc.function?.arguments) })).filter((t) => t.name);
  if (!text && !toolCalls.length) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  if (json.prompt_eval_count || json.eval_count) onUsage?.({ in: json.prompt_eval_count || 0, out: json.eval_count || 0 });
  return { text, toolCalls };
}
