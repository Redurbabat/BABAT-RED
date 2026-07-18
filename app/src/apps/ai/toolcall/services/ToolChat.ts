import type { DB } from "../../../../database/schema";
import {
  kiConfig, KiFehler, mitRetry, istRatelimitStatus, parseRetryAfter,
  fuerAnthropic, fuerOllama, anthropicHeaders, ollamaHeaders,
  type ChatMessage,
} from "../../agenten/services/OllamaService";
import { protokolliereKiAufruf } from "../../ops/services/OpsService";
import { dbStore } from "../../../../database/store";
import type { RedToolDef, RedToolCall } from "./ToolSchema";
import {
  alsOpenAiTools, alsAnthropicTools, alsOllamaTools,
  parseOpenAiToolCalls, parseAnthropicToolCalls, parseOllamaToolCalls,
} from "./ToolProviderFormat";

/* ============================================================
 * 🎛 RED Tool-Calling — Netzwerk-Schicht (echtes Function-Calling).
 *
 * `kiChatMitWerkzeugen` schickt die Werkzeug-Definitionen als NATIVEN `tools`-
 * Parameter an den aktiven Provider (die drei bestehenden Adapter aus
 * OllamaService: OpenAI-kompatibel / Anthropic / Ollama) und liefert Text +
 * die vom Modell vorgeschlagenen Werkzeug-Aufrufe zurück. KEIN zweiter KI-Pfad:
 * wir nutzen `kiConfig`, dieselbe Nachrichten-Konvertierung und dieselben Header
 * wie `kiChat`. Bewusst NICHT-streamend — wir brauchen die vollständige
 * tool_calls-Liste, bevor irgendetwas (nach Bestätigung) angewendet wird.
 *
 * Rückwärtskompatibel: `kiChat` bleibt exakt wie es war. Diese Funktion ist rein
 * additiv und wird nur aufgerufen, wenn Tool-Calling aktiv ist (Schalter).
 *
 * Ops-Trace („kein Agent ohne Trace"): jeder Aufruf landet mit echter Provider-
 * Usage (falls geliefert, sonst chars/4-Schätzung) im redOs.ops-Log.
 * ============================================================ */

export interface ToolChatErgebnis {
  text: string;
  toolCalls: RedToolCall[];
}

interface RohErgebnis extends ToolChatErgebnis {
  usage: { in: number; out: number } | null;
}

const ANTHROPIC_MAX_TOKENS = 4096;
const ANTHROPIC_VERSION_URL = "/v1/messages";

async function rohMitTools(
  db: DB, messages: ChatMessage[], defs: RedToolDef[], signal?: AbortSignal,
): Promise<RohErgebnis> {
  const c = kiConfig(db);

  if (c.provider === "anthropic") {
    if (!c.key) throw new KiFehler("auth", "Claude (Anthropic): API-Schlüssel fehlt (RED AI → KI-Anbieter).");
    const { system, messages: msgs } = fuerAnthropic(messages);
    let res: Response;
    try {
      res = await fetch(`${c.url.replace(/\/$/, "")}${ANTHROPIC_VERSION_URL}`, {
        method: "POST",
        headers: anthropicHeaders(c.key),
        body: JSON.stringify({
          model: c.model, max_tokens: ANTHROPIC_MAX_TOKENS,
          system: system || undefined, messages: msgs,
          tools: alsAnthropicTools(defs), stream: false,
        }),
        signal,
      });
    } catch (e) {
      if (istAbbruchLokal(e)) throw e;
      throw new KiFehler("netzwerk", "Claude (Anthropic) nicht erreichbar (Internet/CORS?).");
    }
    if (!res.ok) {
      const t = await res.text().catch(() => "");
      if (res.status === 401) throw new KiFehler("auth", "Anthropic-Schlüssel ungültig (401).");
      if (istRatelimitStatus(res.status)) throw new KiFehler("ratelimit", `Claude Rate-Limit/Überlast (${res.status}) — kurz warten.`, parseRetryAfter(res));
      throw new KiFehler("unbekannt", `Claude-Fehler ${res.status}${t ? ": " + t.slice(0, 140) : ""}`);
    }
    const json = (await res.json()) as Parameters<typeof parseAnthropicToolCalls>[0] & { usage?: { input_tokens?: number; output_tokens?: number } };
    const { text, toolCalls } = parseAnthropicToolCalls(json);
    if (!text && !toolCalls.length) throw new KiFehler("leer", "Leere Antwort vom Modell.");
    return { text, toolCalls, usage: json.usage ? { in: json.usage.input_tokens || 0, out: json.usage.output_tokens || 0 } : null };
  }

  if (c.provider === "openai") {
    if (!c.url || !c.key) throw new KiFehler("auth", "Cloud-KI: Basis-URL und API-Schlüssel fehlen (RED AI → KI-Anbieter).");
    let res: Response;
    try {
      res = await fetch(`${c.url.replace(/\/$/, "")}/chat/completions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${c.key}` },
        body: JSON.stringify({ model: c.model, messages, tools: alsOpenAiTools(defs), stream: false }),
        signal,
      });
    } catch (e) {
      if (istAbbruchLokal(e)) throw e;
      throw new KiFehler("netzwerk", "Cloud-KI nicht erreichbar (Internet/CORS?).");
    }
    if (!res.ok) {
      const t = await res.text().catch(() => "");
      if (res.status === 401) throw new KiFehler("auth", "API-Schlüssel ungültig (401).");
      if (istRatelimitStatus(res.status)) throw new KiFehler("ratelimit", `Cloud-KI Rate-Limit/Überlast (${res.status}) — kurz warten.`, parseRetryAfter(res));
      throw new KiFehler("unbekannt", `Cloud-KI-Fehler ${res.status}${t ? ": " + t.slice(0, 120) : ""}`);
    }
    const json = (await res.json()) as Parameters<typeof parseOpenAiToolCalls>[0] & { usage?: { prompt_tokens?: number; completion_tokens?: number } };
    const { text, toolCalls } = parseOpenAiToolCalls(json);
    if (!text && !toolCalls.length) throw new KiFehler("leer", "Leere Antwort vom Modell.");
    return { text, toolCalls, usage: json.usage ? { in: json.usage.prompt_tokens || 0, out: json.usage.completion_tokens || 0 } : null };
  }

  // Ollama (native tools, nicht-streamend)
  let res: Response;
  try {
    res = await fetch(`${c.url.replace(/\/$/, "")}/api/chat`, {
      method: "POST",
      headers: ollamaHeaders(c.secret, true),
      body: JSON.stringify({ model: c.model, messages: fuerOllama(messages), tools: alsOllamaTools(defs), stream: false }),
      signal,
    });
  } catch (e) {
    if (istAbbruchLokal(e)) throw e;
    throw new KiFehler("netzwerk", "Ollama nicht erreichbar (läuft es mit OLLAMA_ORIGINS=*?).");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    if (res.status === 404 && /model/i.test(t)) throw new KiFehler("modell", `Modell „${c.model}" fehlt — hole es mit: ollama pull ${c.model}`);
    if (istRatelimitStatus(res.status)) throw new KiFehler("ratelimit", `Ollama überlastet (${res.status}) — kurz warten.`, parseRetryAfter(res));
    throw new KiFehler("unbekannt", `Ollama-Fehler ${res.status}`);
  }
  const json = (await res.json()) as Parameters<typeof parseOllamaToolCalls>[0] & { prompt_eval_count?: number; eval_count?: number };
  const { text, toolCalls } = parseOllamaToolCalls(json);
  if (!text && !toolCalls.length) throw new KiFehler("leer", "Leere Antwort vom Modell.");
  const usage = (typeof json.prompt_eval_count === "number" || typeof json.eval_count === "number")
    ? { in: json.prompt_eval_count || 0, out: json.eval_count || 0 } : null;
  return { text, toolCalls, usage };
}

/** Nutzer-Abbruch (⏹) erkennen — robust gegen DOMException/Error. */
function istAbbruchLokal(e: unknown): boolean {
  return !!e && typeof e === "object" && (e as { name?: string }).name === "AbortError";
}

/**
 * Chat MIT Werkzeugen: schickt `defs` als nativen `tools`-Parameter an den aktiven
 * Provider und liefert `{ text, toolCalls }`. Transiente Netzwerkfehler werden bis 2×
 * mit Backoff wiederholt (wie `kiChat`). Jeder Aufruf wird im Ops-Log verbucht.
 */
export function kiChatMitWerkzeugen(db: DB, messages: ChatMessage[], defs: RedToolDef[], signal?: AbortSignal): Promise<ToolChatErgebnis> {
  const c = kiConfig(db);
  const start = Date.now();
  const inText = messages.map((m) => (typeof m.content === "string" ? m.content : "")).join(" ");
  return (async () => {
    let ok = true;
    let fehlerArt: string | undefined;
    let erg: RohErgebnis = { text: "", toolCalls: [], usage: null };
    try {
      // Nicht-streamend → warGestreamt bleibt false, Retry greift bei „netzwerk".
      erg = await mitRetry(() => rohMitTools(db, messages, defs, signal), () => false);
      return { text: erg.text, toolCalls: erg.toolCalls };
    } catch (e) {
      ok = false;
      fehlerArt = e instanceof KiFehler ? e.art : "unbekannt";
      throw e;
    } finally {
      const tok = (s: string) => Math.max(0, Math.ceil((s || "").length / 4));
      const antwortText = erg.text + erg.toolCalls.map((t) => t.name + JSON.stringify(t.args)).join("");
      void protokolliereOpsTool({
        provider: c.provider, model: c.model || "?", agent: "toolcall",
        tokensIn: erg.usage?.in ?? tok(inText),
        tokensOut: erg.usage?.out ?? tok(antwortText),
        geschaetzt: !erg.usage,
        ms: Date.now() - start, ok, fehlerArt,
      });
    }
  })();
}

async function protokolliereOpsTool(e: { provider: string; model: string; agent: string; tokensIn: number; tokensOut: number; ms: number; ok: boolean; geschaetzt: boolean; fehlerArt?: string }) {
  try {
    dbStore.update(protokolliereKiAufruf({ ...e, zeit: new Date().toISOString() }));
  } catch { /* Ops-Logging darf einen KI-Aufruf nie brechen */ }
}
