import type { RedToolDef, RedToolCall } from "./ToolSchema";

/* ============================================================
 * 🔌 Provider-Format-Brücke fürs Function-Calling.
 * Wandelt unsere provider-neutralen RedToolDef[] in den nativen
 * `tools`-Parameter jedes der DREI bestehenden Adapter (OpenAI-
 * kompatibel / Anthropic / Ollama) und parst die Werkzeug-Aufrufe
 * aus deren Antworten zurück in RedToolCall[]. Rein, dependency-frei,
 * voll unit-testbar (kein Netzwerk hier).
 *
 * Protokoll-Unterschiede (bewusst je Provider getrennt):
 * - OpenAI:    tools:[{type:"function",function:{name,description,parameters}}]
 *              → message.tool_calls[].function.arguments = JSON-STRING
 * - Anthropic: tools:[{name,description,input_schema}]
 *              → content[]{type:"tool_use",id,name,input:OBJEKT}
 * - Ollama:    tools:[{type:"function",function:{...}}] (OpenAI-nah)
 *              → message.tool_calls[].function.arguments = OBJEKT
 * ============================================================ */

/* ===== Werkzeuge → Provider-`tools` ===== */

export function alsOpenAiTools(defs: RedToolDef[]): unknown[] {
  return defs.map((d) => ({
    type: "function",
    function: { name: d.name, description: d.beschreibung, parameters: d.parameters },
  }));
}

export function alsAnthropicTools(defs: RedToolDef[]): unknown[] {
  return defs.map((d) => ({
    name: d.name,
    description: d.beschreibung,
    input_schema: d.parameters,
  }));
}

/** Ollama (native tools ab 0.3.x) spricht das OpenAI-nahe Format. */
export function alsOllamaTools(defs: RedToolDef[]): unknown[] {
  return alsOpenAiTools(defs);
}

/* ===== Antworten → RedToolCall[] ===== */

/** Robust: nimmt ein „arguments"-Feld entgegen, das ein JSON-String ODER schon
 * ein Objekt sein kann (Provider variieren) und liefert immer ein flaches Objekt. */
function normalisiereArgs(roh: unknown): Record<string, unknown> {
  if (roh && typeof roh === "object") return roh as Record<string, unknown>;
  if (typeof roh === "string") {
    const s = roh.trim();
    if (!s) return {};
    try {
      const j = JSON.parse(s);
      return j && typeof j === "object" ? (j as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  return {};
}

type OpenAiToolCall = { id?: string; function?: { name?: string; arguments?: unknown } };
type OpenAiAntwort = { choices?: { message?: { content?: string; tool_calls?: OpenAiToolCall[] } }[] };

export function parseOpenAiToolCalls(json: OpenAiAntwort): { text: string; toolCalls: RedToolCall[] } {
  const msg = json.choices?.[0]?.message;
  const text = (msg?.content || "").trim();
  const toolCalls: RedToolCall[] = (msg?.tool_calls || [])
    .filter((c) => c.function?.name)
    .map((c) => ({ id: c.id || "", name: c.function!.name!, args: normalisiereArgs(c.function!.arguments) }));
  return { text, toolCalls };
}

type AnthropicBlock = { type?: string; text?: string; id?: string; name?: string; input?: unknown };
type AnthropicAntwort = { content?: AnthropicBlock[] };

export function parseAnthropicToolCalls(json: AnthropicAntwort): { text: string; toolCalls: RedToolCall[] } {
  const bloecke = json.content || [];
  const text = bloecke.filter((b) => b.type === "text").map((b) => b.text || "").join("").trim();
  const toolCalls: RedToolCall[] = bloecke
    .filter((b) => b.type === "tool_use" && b.name)
    .map((b) => ({ id: b.id || "", name: b.name!, args: normalisiereArgs(b.input) }));
  return { text, toolCalls };
}

type OllamaToolCall = { function?: { name?: string; arguments?: unknown } };
type OllamaAntwort = { message?: { content?: string; tool_calls?: OllamaToolCall[] } };

export function parseOllamaToolCalls(json: OllamaAntwort): { text: string; toolCalls: RedToolCall[] } {
  const msg = json.message;
  const text = (msg?.content || "").trim();
  const toolCalls: RedToolCall[] = (msg?.tool_calls || [])
    .filter((c) => c.function?.name)
    .map((c) => ({ id: "", name: c.function!.name!, args: normalisiereArgs(c.function!.arguments) }));
  return { text, toolCalls };
}
