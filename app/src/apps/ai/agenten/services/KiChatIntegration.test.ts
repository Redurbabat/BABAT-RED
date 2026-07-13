import { afterEach, describe, expect, it, vi } from "vitest";
import { KiFehler, kiChat } from "./OllamaService";
import { dbStore } from "../../../../database/store";

/* Integrations-Test am Choke-Point: kiChat mit gemocktem fetch (Standard-Provider
 * Ollama). Prüft den Happy-Path, die Fehler-Typisierung und dass der wiederholt
 * beteuerte Satz „kein Agent ohne Trace" wirklich gilt (Ops-Log wächst). */

const ollamaAntwort = (text: string) =>
  new Response(JSON.stringify({ message: { content: text }, prompt_eval_count: 5, eval_count: 7 }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("kiChat (Integration, gemockter fetch)", () => {
  it("returns the model text on success and records real token usage in the ops log", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ollamaAntwort("Silav!")));
    const db = dbStore.getSnapshot();
    const vorher = db.redOs?.ops?.log?.length ?? 0;

    const text = await kiChat(db, [{ role: "user", content: "Hallo" }]);
    expect(text).toBe("Silav!");

    // Ops-Trace läuft über einen dynamischen Import im finally — kurz nachgeben.
    await new Promise((r) => setTimeout(r, 50));
    const log = dbStore.getSnapshot().redOs?.ops?.log ?? [];
    expect(log.length).toBeGreaterThan(vorher);
    expect(log[0].ok).toBe(true);
    expect(log[0].tokensIn).toBe(5);
    expect(log[0].tokensOut).toBe(7);
  });

  it("throws KiFehler(netzwerk) after exhausting retries when the provider is unreachable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const db = dbStore.getSnapshot();

    const fehler = await kiChat(db, [{ role: "user", content: "Hallo" }]).catch((e) => e);
    expect(fehler).toBeInstanceOf(KiFehler);
    expect((fehler as KiFehler).art).toBe("netzwerk");
    // Retry-Verhalten: 3 Versuche insgesamt
    expect((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.length).toBe(3);
  }, 15000);

  it("throws KiFehler(leer) without retrying when the model returns empty content", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ollamaAntwort("")));
    const db = dbStore.getSnapshot();

    const fehler = await kiChat(db, [{ role: "user", content: "Hallo" }]).catch((e) => e);
    expect(fehler).toBeInstanceOf(KiFehler);
    expect((fehler as KiFehler).art).toBe("leer");
    expect((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.length).toBe(1);
  });

  it("logs a failed call to the ops trace as ok:false", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("kaputt", { status: 500 })));
    const db = dbStore.getSnapshot();
    const vorher = db.redOs?.ops?.log?.length ?? 0;

    await expect(kiChat(db, [{ role: "user", content: "Hallo" }])).rejects.toThrow();
    await new Promise((r) => setTimeout(r, 50));
    const log = dbStore.getSnapshot().redOs?.ops?.log ?? [];
    expect(log.length).toBeGreaterThan(vorher);
    expect(log[0].ok).toBe(false);
  });
});
