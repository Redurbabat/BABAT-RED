import { afterEach, describe, expect, it, vi } from "vitest";
import { KiFehler, kiChat, istRatelimitStatus, istWiederholbar, parseRetryAfter } from "./OllamaService";
import { dbStore } from "../../../../database/store";

/* Integrations-Test am Choke-Point: kiChat mit gemocktem fetch (Standard-Provider
 * Ollama). Prüft den Happy-Path, die Fehler-Typisierung und dass der wiederholt
 * beteuerte Satz „kein Agent ohne Trace" wirklich gilt (Ops-Log wächst). */

const ollamaAntwort = (text: string) =>
  new Response(JSON.stringify({ message: { content: text }, prompt_eval_count: 5, eval_count: 7 }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

const ollamaAntwortUsage = (text: string, pin: number, pout: number) =>
  new Response(JSON.stringify({ message: { content: text }, prompt_eval_count: pin, eval_count: pout }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

afterEach(() => {
  vi.restoreAllMocks();
});

type OpsLog = NonNullable<NonNullable<ReturnType<typeof dbStore.getSnapshot>["redOs"]>["ops"]>["log"];
/** Ops-Logging läuft fire-and-forget (dynamischer Import im finally). Statt eines festen
 * Sleeps (unter paralleler Last flaky) pollen wir, bis der Trace da ist — deterministisch. */
async function warteAufOps(pruef: (log: OpsLog) => boolean, timeoutMs = 3000): Promise<void> {
  const start = Date.now();
  for (;;) {
    if (pruef(dbStore.getSnapshot().redOs?.ops?.log ?? [])) return;
    if (Date.now() - start > timeoutMs) return; // Timeout → die folgende Assertion schlägt fehl (aussagekräftiger als hier zu werfen)
    await new Promise((r) => setTimeout(r, 10));
  }
}

describe("kiChat (Integration, gemockter fetch)", () => {
  it("returns the model text on success and records real token usage in the ops log", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ollamaAntwort("Silav!")));
    const db = dbStore.getSnapshot();
    const vorher = db.redOs?.ops?.log?.length ?? 0;

    const text = await kiChat(db, [{ role: "user", content: "Hallo" }]);
    expect(text).toBe("Silav!");

    // Ops-Trace läuft über einen dynamischen Import im finally — bis er da ist pollen.
    await warteAufOps((l) => l.length > vorher);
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

  it("attributes token usage PER CALL under concurrency (no shared global slot)", async () => {
    // Erster Aufruf antwortet langsam mit Usage 100/10, zweiter schnell mit 5/2.
    // Mit dem früheren Modul-globalen Slot konnten sich nebenläufige Aufrufe die Usage
    // gegenseitig überschreiben; jetzt bindet jeder kiChat-Aufruf seinen eigenen Slot.
    let i = 0;
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => {
      const k = i++;
      if (k === 0) { await new Promise((r) => setTimeout(r, 40)); return ollamaAntwortUsage("A", 100, 10); }
      return ollamaAntwortUsage("B", 5, 2);
    }));
    const db = dbStore.getSnapshot();
    const vorher = db.redOs?.ops?.log?.length ?? 0;

    const [a, b] = await Promise.all([
      kiChat(db, [{ role: "user", content: "AAAA" }]),
      kiChat(db, [{ role: "user", content: "BBBB" }]),
    ]);
    expect(a).toBe("A");
    expect(b).toBe("B");

    const beide = (l: OpsLog) => {
      const neu = l.slice(0, l.length - vorher).map((e) => `${e.tokensIn}/${e.tokensOut}`);
      return neu.includes("100/10") && neu.includes("5/2");
    };
    await warteAufOps(beide);
    const log = dbStore.getSnapshot().redOs?.ops?.log ?? [];
    const neu = log.slice(0, log.length - vorher).map((e) => `${e.tokensIn}/${e.tokensOut}`);
    expect(neu).toContain("100/10");
    expect(neu).toContain("5/2");
  });

  it("classifies 429/503/529 as retryable rate-limit, others not", () => {
    expect(istRatelimitStatus(429)).toBe(true);
    expect(istRatelimitStatus(503)).toBe(true);
    expect(istRatelimitStatus(529)).toBe(true);
    expect(istRatelimitStatus(400)).toBe(false);
    expect(istRatelimitStatus(401)).toBe(false);
    expect(istWiederholbar(new KiFehler("ratelimit", "x"))).toBe(true);
    expect(istWiederholbar(new KiFehler("netzwerk", "x"))).toBe(true);
    expect(istWiederholbar(new KiFehler("auth", "x"))).toBe(false);
    expect(istWiederholbar(new KiFehler("leer", "x"))).toBe(false);
  });

  it("retries a 429 rate-limit and succeeds on the next attempt", async () => {
    let n = 0;
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () =>
      n++ === 0 ? new Response("rate limited", { status: 429 }) : ollamaAntwort("ok nach retry")));
    const db = dbStore.getSnapshot();
    const text = await kiChat(db, [{ role: "user", content: "Hi" }]);
    expect(text).toBe("ok nach retry");
    expect((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.length).toBe(2);
  }, 10000);

  it("parseRetryAfter reads seconds and HTTP-date; undefined when absent", () => {
    expect(parseRetryAfter(new Response("", { headers: { "retry-after": "2" } }))).toBe(2000);
    expect(parseRetryAfter(new Response(""))).toBeUndefined();
    const inEinerSekunde = new Date(Date.now() + 1000).toUTCString();
    const ms = parseRetryAfter(new Response("", { headers: { "retry-after": inEinerSekunde } }));
    expect(ms).toBeGreaterThanOrEqual(0);
    expect(ms).toBeLessThanOrEqual(2000);
  });

  it("honors Retry-After (0s) on a 429 → fast retry then success", async () => {
    let n = 0;
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () =>
      n++ === 0 ? new Response("slow down", { status: 429, headers: { "retry-after": "0" } }) : ollamaAntwort("ok")));
    const db = dbStore.getSnapshot();
    const text = await kiChat(db, [{ role: "user", content: "Hi" }]);
    expect(text).toBe("ok");
    expect((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.length).toBe(2);
  });

  it("does NOT retry a 401 auth error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 401 })));
    const db = dbStore.getSnapshot();
    // Standard-Provider ollama liefert bei 401 „unbekannt"; auf openai wäre es „auth".
    await expect(kiChat(db, [{ role: "user", content: "Hi" }])).rejects.toBeInstanceOf(KiFehler);
    expect((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.length).toBe(1);
  });

  it("logs a failed call to the ops trace as ok:false", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("kaputt", { status: 500 })));
    const db = dbStore.getSnapshot();
    const vorher = db.redOs?.ops?.log?.length ?? 0;

    await expect(kiChat(db, [{ role: "user", content: "Hallo" }])).rejects.toThrow();
    await warteAufOps((l) => l.length > vorher);
    const log = dbStore.getSnapshot().redOs?.ops?.log ?? [];
    expect(log.length).toBeGreaterThan(vorher);
    expect(log[0].ok).toBe(false);
    // Diagnose: die Fehler-Art landet im Trace (500 → „unbekannt").
    expect(log[0].fehlerArt).toBe("unbekannt");
  });

  it("records the failure reason (fehlerArt) for a network error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const db = dbStore.getSnapshot();
    const vorher = db.redOs?.ops?.log?.length ?? 0;
    await kiChat(db, [{ role: "user", content: "Hallo" }]).catch(() => {});
    await warteAufOps((l) => l.length > vorher && l[0]?.fehlerArt === "netzwerk");
    expect((dbStore.getSnapshot().redOs?.ops?.log ?? [])[0]?.fehlerArt).toBe("netzwerk");
  }, 15000);
});
