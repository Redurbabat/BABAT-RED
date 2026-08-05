import { afterEach, describe, expect, it, vi } from "vitest";
import { chatMitAgent } from "./OllamaService";
import { AGENTS } from "../data/agents";
import { dbStore } from "../../../../database/store";

/* Prüft die RAG-Erdung: chatMitAgent speist optionalen zusatzKontext als eigene
 * System-Nachricht ein (additiv). Ohne zusatzKontext bleibt der Chat unverändert.
 * Gemockter fetch (Ollama-Standard) fängt den Request-Body ab. */

const ollamaAntwort = (text: string) =>
  new Response(JSON.stringify({ message: { content: text }, prompt_eval_count: 1, eval_count: 1 }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

function letzteMessages(): { role: string; content: unknown }[] {
  const mock = fetch as unknown as ReturnType<typeof vi.fn>;
  const body = JSON.parse(mock.mock.calls[0][1].body as string);
  return body.messages;
}

afterEach(() => vi.restoreAllMocks());

describe("chatMitAgent — Wissens-Kontext (RAG)", () => {
  const agent = AGENTS[0];

  it("fügt zusatzKontext als System-Nachricht mit Wissens-Marker ein", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ollamaAntwort("ok")));
    const { text } = await chatMitAgent(
      dbStore.getSnapshot(), agent, [], "Was weiss ich über X?",
      undefined, undefined, undefined, "## Notiz A\nInhalt über X.",
    );
    expect(text).toBe("ok");
    const msgs = letzteMessages();
    const systemTexte = msgs.filter((m) => m.role === "system").map((m) => String(m.content));
    expect(systemTexte.some((t) => t.includes("RELEVANTES WISSEN") && t.includes("Notiz A"))).toBe(true);
  });

  it("ohne zusatzKontext gibt es keine zusätzliche Wissens-System-Nachricht", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ollamaAntwort("ok")));
    await chatMitAgent(dbStore.getSnapshot(), agent, [], "Hallo");
    const systemTexte = letzteMessages().filter((m) => m.role === "system").map((m) => String(m.content));
    expect(systemTexte.some((t) => t.includes("RELEVANTES WISSEN"))).toBe(false);
  });
});
