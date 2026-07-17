import { describe, expect, it } from "vitest";
import {
  alsOpenAiTools, alsAnthropicTools, alsOllamaTools,
  parseOpenAiToolCalls, parseAnthropicToolCalls, parseOllamaToolCalls,
} from "../ToolProviderFormat";
import { WERKZEUGE, WERKZEUG_NOTIZ_ANLEGEN } from "../ToolSchema";

/* Reine Format-/Parse-Tests (kein Netzwerk). Nagelt fest, dass unsere
 * provider-neutralen Werkzeug-Definitionen korrekt in jedes der drei
 * nativen `tools`-Formate übersetzt und die Antworten zurückgeparst werden. */

describe("Werkzeuge → Provider-tools-Format", () => {
  it("OpenAI: type=function + verschachtelte function{name,description,parameters}", () => {
    const t = alsOpenAiTools([WERKZEUG_NOTIZ_ANLEGEN]) as { type: string; function: { name: string; parameters: unknown } }[];
    expect(t[0].type).toBe("function");
    expect(t[0].function.name).toBe("notiz_anlegen");
    expect(t[0].function.parameters).toEqual(WERKZEUG_NOTIZ_ANLEGEN.parameters);
  });

  it("Anthropic: flach mit input_schema", () => {
    const t = alsAnthropicTools([WERKZEUG_NOTIZ_ANLEGEN]) as { name: string; input_schema: unknown }[];
    expect(t[0].name).toBe("notiz_anlegen");
    expect(t[0].input_schema).toEqual(WERKZEUG_NOTIZ_ANLEGEN.parameters);
    expect((t[0] as { type?: string }).type).toBeUndefined();
  });

  it("Ollama nutzt das OpenAI-nahe Format", () => {
    expect(alsOllamaTools(WERKZEUGE)).toEqual(alsOpenAiTools(WERKZEUGE));
  });
});

describe("Provider-Antwort → RedToolCall[]", () => {
  it("OpenAI: arguments als JSON-STRING wird geparst", () => {
    const { text, toolCalls } = parseOpenAiToolCalls({
      choices: [{ message: { content: "ok", tool_calls: [{ id: "call_1", function: { name: "todo_anlegen", arguments: '{"text":"Milch kaufen"}' } }] } }],
    });
    expect(text).toBe("ok");
    expect(toolCalls).toHaveLength(1);
    expect(toolCalls[0]).toEqual({ id: "call_1", name: "todo_anlegen", args: { text: "Milch kaufen" } });
  });

  it("Anthropic: tool_use-Block mit input-OBJEKT + Text-Block getrennt", () => {
    const { text, toolCalls } = parseAnthropicToolCalls({
      content: [
        { type: "text", text: "Mache ich." },
        { type: "tool_use", id: "toolu_9", name: "notiz_anlegen", input: { titel: "Idee", inhalt: "…" } },
      ],
    });
    expect(text).toBe("Mache ich.");
    expect(toolCalls[0]).toEqual({ id: "toolu_9", name: "notiz_anlegen", args: { titel: "Idee", inhalt: "…" } });
  });

  it("Ollama: arguments als OBJEKT (kein String)", () => {
    const { toolCalls } = parseOllamaToolCalls({
      message: { content: "", tool_calls: [{ function: { name: "buchung_erfassen", arguments: { betrag: 12.5, typ: "aus", kategorie: "Kaffee" } } }] },
    });
    expect(toolCalls[0].name).toBe("buchung_erfassen");
    expect(toolCalls[0].args).toEqual({ betrag: 12.5, typ: "aus", kategorie: "Kaffee" });
  });

  it("robust: kaputte JSON-arguments → leeres Objekt statt Absturz", () => {
    const kaputt = { id: "x", function: { name: "todo_anlegen", arguments: "{kaputt" } };
    const antwort = { choices: [{ message: { tool_calls: [kaputt] } }] };
    const { toolCalls } = parseOpenAiToolCalls(antwort);
    expect(toolCalls[0].args).toEqual({});
  });

  it("ohne tool_calls: nur Text, leeres toolCalls-Array", () => {
    const antwort = { choices: [{ message: { content: "nur text" } }] };
    expect(parseOpenAiToolCalls(antwort)).toEqual({ text: "nur text", toolCalls: [] });
  });
});
