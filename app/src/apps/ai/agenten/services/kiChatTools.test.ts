import { afterEach, describe, expect, it, vi } from "vitest";
import { kiChatMitTools } from "./OllamaService";
import { toolsFuerProvider } from "./redTools";
import { dbStore } from "../../../../database/store";
import type { DB } from "../../../../database/schema";

/* Function-Calling am Choke-Point: kiChatMitTools parst die Tool-Aufrufe der
 * Provider (OpenAI-Format + Anthropic-Format) korrekt zu {name,args}. Gemockt. */

function mitProvider(over: Record<string, unknown>): DB {
  const base = dbStore.getSnapshot();
  return { ...base, redOs: { ...base.redOs, ...over } } as DB;
}
const json = (o: unknown) => new Response(JSON.stringify(o), { status: 200, headers: { "Content-Type": "application/json" } });

afterEach(() => vi.restoreAllMocks());

describe("kiChatMitTools", () => {
  it("parst OpenAI tool_calls (arguments als JSON-String) zu {name,args}", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({
      choices: [{ message: { content: "", tool_calls: [{ id: "c1", function: { name: "todo_erstellen", arguments: JSON.stringify({ text: "Milch kaufen", prio: "hoch" }) } }] } }],
      usage: { prompt_tokens: 5, completion_tokens: 2 },
    })));
    const db = mitProvider({ kiProvider: "openai", openaiUrl: "https://x/v1", openaiKey: "k", openaiModel: "m" });
    const res = await kiChatMitTools(db, [{ role: "user", content: "leg ein todo an" }], toolsFuerProvider("openai"));
    expect(res.toolCalls).toHaveLength(1);
    expect(res.toolCalls[0].name).toBe("todo_erstellen");
    expect(res.toolCalls[0].args.text).toBe("Milch kaufen");
  });

  it("parst Anthropic tool_use-Blöcke (input als Objekt)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({
      content: [
        { type: "text", text: "Klar, ich lege das an." },
        { type: "tool_use", name: "notiz_erstellen", input: { titel: "Idee X", inhalt: "…" } },
      ],
      usage: { input_tokens: 4, output_tokens: 6 },
    })));
    const db = mitProvider({ kiProvider: "anthropic", anthropicKey: "k", anthropicModel: "claude-opus-4-8" });
    const res = await kiChatMitTools(db, [{ role: "user", content: "notiz bitte" }], toolsFuerProvider("anthropic"));
    expect(res.text).toContain("lege das an");
    expect(res.toolCalls[0].name).toBe("notiz_erstellen");
    expect(res.toolCalls[0].args.titel).toBe("Idee X");
  });

  it("reine Textantwort ohne Tool-Aufruf ist gültig", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json({
      choices: [{ message: { content: "Nur Text." } }],
    })));
    const db = mitProvider({ kiProvider: "openai", openaiUrl: "https://x/v1", openaiKey: "k", openaiModel: "m" });
    const res = await kiChatMitTools(db, [{ role: "user", content: "hallo" }], toolsFuerProvider("openai"));
    expect(res.text).toBe("Nur Text.");
    expect(res.toolCalls).toHaveLength(0);
  });
});
