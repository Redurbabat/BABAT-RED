import { afterEach, describe, expect, it, vi } from "vitest";
import { laufeWerkzeugSchleife } from "../ToolCallRunner";
import { dbStore } from "../../../../../database/store";
import { ros } from "../../../../brain/wissen/services/WissenService";

/* Tests der agentischen Such-dann-Handeln-Schleife mit gemocktem fetch (Ollama).
 * Prüft: Lese-Werkzeug wird ausgeführt + zurückgespeist, das Modell schlägt dann
 * ein schreibendes Werkzeug vor, die Schleife stoppt zur Bestätigung. */

const ollamaAntwort = (toolCalls: unknown[], content = "") =>
  new Response(JSON.stringify({ message: { content, tool_calls: toolCalls }, prompt_eval_count: 3, eval_count: 2 }), { status: 200 });

const toolCall = (name: string, args: Record<string, unknown>) => ({ function: { name, arguments: args } });

afterEach(() => {
  vi.restoreAllMocks();
  Object.assign(ros(dbStore.getSnapshot()), { kiProvider: "ollama", ollamaUrl: "http://localhost:11434", ollamaModel: "llama3.2" });
});

describe("laufeWerkzeugSchleife (Such-dann-Handeln)", () => {
  it("führt ein Lese-Werkzeug aus, speist es zurück und stoppt beim schreibenden Vorschlag", async () => {
    Object.assign(ros(dbStore.getSnapshot()), { kiProvider: "ollama" });
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(ollamaAntwort([toolCall("todo_lesen", {})]))
      .mockResolvedValueOnce(ollamaAntwort([toolCall("todo_anlegen", { text: "Zahnarzt anrufen" })]));
    vi.stubGlobal("fetch", fetchMock);

    const erg = await laufeWerkzeugSchleife(dbStore.getSnapshot(), "Was steht an, und leg eine Aufgabe an");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(erg.leseErgebnisse.map((r) => r.name)).toContain("todo_lesen");
    expect(erg.aktionen).toHaveLength(1);
    expect(erg.aktionen[0].toolId).toBe("todo.anlegen");
    // Die zweite Anfrage enthielt das zurückgespeiste Lese-Ergebnis.
    const zweiterBody = JSON.parse((fetchMock.mock.calls[1][1] as RequestInit).body as string);
    const letzteNachricht = zweiterBody.messages[zweiterBody.messages.length - 1];
    expect(String(letzteNachricht.content)).toMatch(/Werkzeug-Ergebnisse/);
  });

  it("stoppt sofort, wenn das Modell nur antwortet (kein Werkzeug)", async () => {
    Object.assign(ros(dbStore.getSnapshot()), { kiProvider: "ollama" });
    const fetchMock = vi.fn().mockResolvedValue(ollamaAntwort([], "Alles erledigt."));
    vi.stubGlobal("fetch", fetchMock);

    const erg = await laufeWerkzeugSchleife(dbStore.getSnapshot(), "Wie geht es dir?");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(erg.text).toBe("Alles erledigt.");
    expect(erg.aktionen).toHaveLength(0);
  });

  it("respektiert das harte Rundenlimit (kein Endlos-Lesen)", async () => {
    Object.assign(ros(dbStore.getSnapshot()), { kiProvider: "ollama" });
    // Das Modell ruft IMMER nur ein Lese-Werkzeug → Schleife muss beim Limit stoppen.
    const fetchMock = vi.fn().mockResolvedValue(ollamaAntwort([toolCall("notiz_suchen", { suche: "x" })]));
    vi.stubGlobal("fetch", fetchMock);

    const erg = await laufeWerkzeugSchleife(dbStore.getSnapshot(), "Suche endlos", undefined, 2);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(erg.aktionen).toHaveLength(0);
  });

  it("gibt einen Fehler ehrlich zurück (kein Absturz)", async () => {
    Object.assign(ros(dbStore.getSnapshot()), { kiProvider: "ollama" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const erg = await laufeWerkzeugSchleife(dbStore.getSnapshot(), "test", undefined, 1);
    expect(erg.echteKi).toBe(false);
    expect(erg.fehler).toBeTruthy();
  }, 15000);
});
