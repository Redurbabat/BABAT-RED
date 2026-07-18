import { afterEach, describe, expect, it, vi } from "vitest";
import { kiChatMitWerkzeugen } from "../ToolChat";
import { WERKZEUGE } from "../ToolSchema";
import { dbStore } from "../../../../../database/store";
import { ros } from "../../../../brain/wissen/services/WissenService";
import type { DB } from "../../../../../database/schema";

/* Integrations-Tests der Tool-Calling-Netzwerk-Schicht mit gemocktem fetch.
 * Prüft je Provider: Werkzeuge werden als nativer `tools`-Parameter gesendet und
 * die tool_calls korrekt zurückgeparst. Der Choke-Point bleibt derselbe wie kiChat. */

function setzeProvider(patch: Partial<DB["redOs"]>): void {
  // ros() legt redOs selbstheilend an (Snapshot ist die Live-DB).
  Object.assign(ros(dbStore.getSnapshot()), patch);
}

afterEach(() => {
  vi.restoreAllMocks();
  // Zurück auf den Standard-Provider, damit andere Tests unbeeinflusst bleiben.
  setzeProvider({ kiProvider: "ollama" });
});

describe("kiChatMitWerkzeugen (Provider-tools-API, gemockter fetch)", () => {
  it("Ollama: sendet tools und parst message.tool_calls (arguments als Objekt)", async () => {
    setzeProvider({ kiProvider: "ollama", ollamaUrl: "http://localhost:11434", ollamaModel: "llama3.2" });
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      message: { content: "", tool_calls: [{ function: { name: "todo_anlegen", arguments: { text: "Zahnarzt anrufen" } } }] },
      prompt_eval_count: 11, eval_count: 3,
    }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const erg = await kiChatMitWerkzeugen(dbStore.getSnapshot(), [{ role: "user", content: "Erinnere mich" }], WERKZEUGE);
    expect(erg.toolCalls).toHaveLength(1);
    expect(erg.toolCalls[0]).toEqual({ id: "", name: "todo_anlegen", args: { text: "Zahnarzt anrufen" } });

    // Der Request enthält den nativen tools-Parameter.
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(Array.isArray(body.tools)).toBe(true);
    expect(body.tools[0].function.name).toBe("notiz_suchen");
    expect(body.stream).toBe(false);
  });

  it("OpenAI-kompatibel: parst choices[].message.tool_calls (arguments als JSON-String)", async () => {
    setzeProvider({ kiProvider: "openai", openaiUrl: "https://api.example.com/v1", openaiKey: "sk-test", openaiModel: "gpt-x" });
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      choices: [{ message: { content: "", tool_calls: [{ id: "c1", function: { name: "buchung_erfassen", arguments: '{"betrag":9.9,"typ":"aus","kategorie":"Kaffee"}' } }] } }],
      usage: { prompt_tokens: 20, completion_tokens: 8 },
    }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const erg = await kiChatMitWerkzeugen(dbStore.getSnapshot(), [{ role: "user", content: "9.90 Kaffee ausgegeben" }], WERKZEUGE);
    expect(erg.toolCalls[0]).toEqual({ id: "c1", name: "buchung_erfassen", args: { betrag: 9.9, typ: "aus", kategorie: "Kaffee" } });
    const url = fetchMock.mock.calls[0][0] as string;
    expect(url).toContain("/chat/completions");
  });

  it("Anthropic: parst content[].tool_use (input als Objekt) + trennt Text", async () => {
    setzeProvider({ kiProvider: "anthropic", anthropicUrl: "https://api.anthropic.com", anthropicKey: "sk-ant", anthropicModel: "claude-opus-4-8" });
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({
      content: [
        { type: "text", text: "Lege ich an." },
        { type: "tool_use", id: "toolu_1", name: "notiz_anlegen", input: { titel: "Merken", inhalt: "wichtig" } },
      ],
      usage: { input_tokens: 30, output_tokens: 12 },
    }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const erg = await kiChatMitWerkzeugen(dbStore.getSnapshot(), [{ role: "user", content: "Notiere das" }], WERKZEUGE);
    expect(erg.text).toBe("Lege ich an.");
    expect(erg.toolCalls[0]).toEqual({ id: "toolu_1", name: "notiz_anlegen", args: { titel: "Merken", inhalt: "wichtig" } });
    // Anthropic bekommt tools als input_schema-Form.
    const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
    expect(body.tools[0].input_schema).toBeDefined();
  });

  it("verbucht den Aufruf im Ops-Log (kein Agent ohne Trace)", async () => {
    setzeProvider({ kiProvider: "ollama" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({
      message: { content: "fertig", tool_calls: [] }, prompt_eval_count: 4, eval_count: 2,
    }), { status: 200 })));
    const vorher = dbStore.getSnapshot().redOs?.ops?.log?.length ?? 0;
    await kiChatMitWerkzeugen(dbStore.getSnapshot(), [{ role: "user", content: "hallo" }], WERKZEUGE);
    await new Promise((r) => setTimeout(r, 30));
    const log = dbStore.getSnapshot().redOs?.ops?.log ?? [];
    expect(log.length).toBeGreaterThan(vorher);
    expect(log[0].agent).toBe("toolcall");
  });
});
