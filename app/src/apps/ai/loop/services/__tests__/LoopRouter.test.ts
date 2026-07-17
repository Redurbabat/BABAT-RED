import { vi, describe, it, expect, beforeEach } from "vitest";
import type { DB, LoopAufgabe } from "../../../../../database/schema";

/* 🔀 RED Loop OS — Router-Sicherheitstests (Welle 9).
 * Der Model Router trägt die sicherheitskritische Routing-Logik:
 * Budget-Stopp, Hand-Übersteuerung und v. a. „PRIVAT geht NIE in die Cloud".
 * Diese Invarianten waren bisher ungetestet — hier festgenagelt.
 * kiErreichbar (Netz-Probe) wird gemockt, kiConfig bleibt echt. */

vi.mock("../../../agenten/services/OllamaService", async (orig) => {
  const actual = await (orig() as Promise<Record<string, unknown>>);
  return { ...actual, kiErreichbar: vi.fn() };
});

import { kiErreichbar } from "../../../agenten/services/OllamaService";
import { routeFuerAufgabe, _routerCacheLeeren, BUDGET_STOPP } from "../LoopRouterService";

const mockErreichbar = kiErreichbar as unknown as ReturnType<typeof vi.fn>;
const setLokal = (erreichbar: boolean) => mockErreichbar.mockResolvedValue(erreichbar);

const dbMit = (redOs: Record<string, unknown> = {}) => ({ redOs } as unknown as DB);
const CLOUD = { openaiKey: "sk-test", openaiUrl: "https://api.example/v1", openaiModel: "m" };
const auf = (ziel: string, modellWahl?: "auto" | "lokal" | "cloud"): LoopAufgabe =>
  ({ id: "t", ziel, typ: "allgemein", agent: "pm", modellWahl, status: "laufend", zyklen: 0, fehlerFolge: 0, kosten: 0, zeit: "" } as LoopAufgabe);

beforeEach(() => {
  _routerCacheLeeren();
  mockErreichbar.mockReset();
});

describe("Budget-Stopp (nie heimlich weiter zahlen)", () => {
  it("Monatsbudget erschöpft → wirft BUDGET-Stopp", async () => {
    const monat = new Date().toISOString().slice(0, 7);
    const db = dbMit({ ops: { preisIn: 10, preisOut: 50, tier: "hobby", log: [{ id: "1", zeit: `${monat}-15T10:00:00Z`, provider: "openai", model: "x", tokensIn: 1, tokensOut: 1, kosten: 100, ms: 1, ok: true }] } });
    setLokal(true);
    await expect(routeFuerAufgabe(db, auf("egal"))).rejects.toThrow(BUDGET_STOPP);
  });

  it("fehlendes ops.tier stürzt NICHT ab (Fallback hobby, kein TypeError)", async () => {
    setLokal(true);
    // ops existiert, aber ohne `tier` (partieller State) — vorher: BUDGET_TIERS[undefined].monat crash.
    const db = dbMit({ ops: { preisIn: 10, preisOut: 50, log: [] } });
    const r = await routeFuerAufgabe(db, auf("kurze notiz"));
    expect(r.provider).toBe("ollama");
  });
});

describe("PRIVAT geht NIE in die Cloud (die harte Regel)", () => {
  it("privat + lokal erreichbar → lokal, selbst wenn Cloud konfiguriert ist", async () => {
    setLokal(true);
    const r = await routeFuerAufgabe(dbMit(CLOUD), auf("meine gesundheit heute"));
    expect(r.provider).toBe("ollama");
    expect(r.grund).toMatch(/privat/);
  });
  it("privat + lokal NICHT erreichbar → Stopp, KEIN Cloud-Ausweichen (auch mit Cloud-Key)", async () => {
    setLokal(false);
    await expect(routeFuerAufgabe(dbMit(CLOUD), auf("finanz-übersicht"))).rejects.toThrow(/nie in die Cloud/);
  });
  it("manuell Cloud gewählt, aber privat → verweigert (Privat schlägt Handwahl)", async () => {
    setLokal(true);
    await expect(routeFuerAufgabe(dbMit(CLOUD), auf("mein arzt-termin", "cloud"))).rejects.toThrow(/nicht in die Cloud/);
  });
});

describe("Hand-Übersteuerung", () => {
  it("manuell lokal + erreichbar → lokal", async () => {
    setLokal(true);
    const r = await routeFuerAufgabe(dbMit(), auf("egal", "lokal"));
    expect(r.provider).toBe("ollama");
    expect(r.grund).toBe("manuell: lokal");
  });
  it("manuell lokal + NICHT erreichbar → Stopp (kein Cloud-Ausweichen)", async () => {
    setLokal(false);
    await expect(routeFuerAufgabe(dbMit(CLOUD), auf("egal", "lokal"))).rejects.toThrow(/nicht erreichbar/);
  });
  it("manuell Cloud ohne Cloud-Anbieter → Fehler", async () => {
    setLokal(true);
    await expect(routeFuerAufgabe(dbMit(), auf("egal", "cloud"))).rejects.toThrow(/Kein Cloud-Anbieter/);
  });
  it("manuell Cloud + Anbieter da → Cloud", async () => {
    setLokal(true);
    const r = await routeFuerAufgabe(dbMit(CLOUD), auf("egal", "cloud"));
    expect(r.provider).toBe("openai");
    expect(r.grund).toBe("manuell: Cloud");
  });
});

describe("Automatik: schwer/leicht + Fallback", () => {
  it("schwere Aufgabe + Cloud da → Cloud", async () => {
    setLokal(true);
    const r = await routeFuerAufgabe(dbMit(CLOUD), auf("analysiere den markt gründlich und ausführlich"));
    expect(r.provider).toBe("openai");
    expect(r.grund).toMatch(/schwer/);
  });
  it("leichte Aufgabe + lokal erreichbar → lokal", async () => {
    setLokal(true);
    const r = await routeFuerAufgabe(dbMit(CLOUD), auf("kurz zusammenfassen"));
    expect(r.provider).toBe("ollama");
    expect(r.grund).toMatch(/leicht/);
  });
  it("leicht + lokal NICHT erreichbar + Cloud da → sichtbarer Cloud-Fallback", async () => {
    setLokal(false);
    const r = await routeFuerAufgabe(dbMit(CLOUD), auf("kurz zusammenfassen"));
    expect(r.provider).toBe("openai");
    expect(r.label).toMatch(/Fallback/);
    expect(r.grund).toMatch(/Fallback/);
  });
  it("gar keine KI erreichbar (kein Ollama, kein Cloud) → Fehler", async () => {
    setLokal(false);
    await expect(routeFuerAufgabe(dbMit(), auf("kurz zusammenfassen"))).rejects.toThrow(/Keine KI erreichbar/);
  });
});

describe("Erreichbarkeits-Cache", () => {
  it("negatives Ergebnis wird nur kurz gecacht (TTL 10s) — Netz-Probe erneut befragt", async () => {
    setLokal(false);
    await routeFuerAufgabe(dbMit(), auf("kurz")).catch(() => {});
    const ersterCount = mockErreichbar.mock.calls.length;
    _routerCacheLeeren();
    setLokal(true);
    const r = await routeFuerAufgabe(dbMit(), auf("kurz"));
    expect(r.provider).toBe("ollama");
    expect(mockErreichbar.mock.calls.length).toBeGreaterThan(ersterCount);
  });
});
