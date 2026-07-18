import { vi, describe, it, expect, beforeEach } from "vitest";
import type { DB } from "../../../../../database/schema";

/* 🔄 RED Loop OS — Engine-Kontrollfluss-Tests am Unit-Level (Welle 10).
 * Die async-Engine (fuehreAufgabeAus) war bisher nur per Browser-E2E gedeckt.
 * Dank injizierbarer LoopDeps (holeDb/update/ki) lässt sie sich mit einer
 * IN-MEMORY-DB deterministisch treiben — kein Singleton-Store, keine Fragilität.
 * Getestet: Happy-Path→Gate, harte Stopps, Router-Fehler-Sofortstopp,
 * kritischer Schritt→Gate, 3-Fehler-Folge, Not-Aus. kiErreichbar gemockt. */

// kiErreichbar (Netz) gemockt; baueSystemPrompt gemockt, weil sein coreSnapshot
// eine volle DB (flashcards/finanzen/…) bräuchte — der Kontrollfluss-Test
// interessiert sich nur für die Engine-Schleife, nicht den Prompt-Inhalt.
vi.mock("../../../agenten/services/OllamaService", async (orig) => {
  const actual = await (orig() as Promise<Record<string, unknown>>);
  return { ...actual, kiErreichbar: vi.fn(), baueSystemPrompt: vi.fn(() => "system-prompt") };
});

import { kiErreichbar } from "../../../agenten/services/OllamaService";
import { fuehreAufgabeAus } from "../LoopEngineService";
import { addAufgabe, findeAufgabe, setzeNotAus, setzeRegeln, leseLoop } from "../LoopKernService";
import { _routerCacheLeeren } from "../LoopRouterService";

const mockErreichbar = kiErreichbar as unknown as ReturnType<typeof vi.fn>;
const setLokal = (erreichbar: boolean) => mockErreichbar.mockResolvedValue(erreichbar);

/** In-Memory-DB: die Engine-Mutatoren arbeiten in-place über loopState(db). */
function frischeDb(): DB { return { redOs: {} } as unknown as DB; }
function depsFuer(db: DB, ki: (db: DB, sys: string, frage: string) => Promise<string>) {
  return { holeDb: () => db, update: (m: (db: DB) => void) => m(db), ki };
}
/** Fake-KI: Plan-Anfrage → JSON-Array, Handeln → gegebene Antwort. */
function fakeKi(schritte: string[], handelnAntwort = "Ein ausreichend langes, plausibles Ergebnis für diesen Schritt.") {
  return vi.fn(async (_db: DB, _sys: string, frage: string) =>
    /Zerlege dieses Ziel/.test(frage) ? JSON.stringify(schritte) : handelnAntwort);
}

beforeEach(() => { _routerCacheLeeren(); mockErreichbar.mockReset(); });

async function laufe(db: DB, ziel: string, ki: ReturnType<typeof fakeKi>, agent = "pm") {
  const { id, mutator } = addAufgabe(ziel, agent);
  mutator(db);
  await fuehreAufgabeAus(depsFuer(db, ki), id);
  return findeAufgabe(db, id)!;
}

describe("Engine-Kontrollfluss (In-Memory)", () => {
  it("Happy Path: Plan → Handeln → schließt am Ergebnis-Gate (watch-Tier)", async () => {
    setLokal(true);
    const db = frischeDb();
    const a = await laufe(db, "Fasse meine Woche zusammen", fakeKi(["Notizen sichten"]));
    expect(a.status).toBe("warte_gate");
    expect(a.plan).toEqual(["Notizen sichten"]);
    expect(a.ergebnis).toContain("plausibles Ergebnis");
    const gate = leseLoop(db).gate.find((g) => g.aufgabeId === a.id);
    expect(gate?.typ).toBe("ergebnis");
    expect(gate?.status).toBe("offen");
  });

  it("Harte Stopp-Bedingung: maxZyklen greift", async () => {
    setLokal(true);
    const db = frischeDb();
    setzeRegeln({ maxZyklen: 1 })(db);
    const a = await laufe(db, "Fasse meine Woche zusammen", fakeKi(["Schritt A", "Schritt B"]));
    expect(a.status).toBe("gestoppt");
    expect(a.stoppGrund).toMatch(/Max\. Iterationen/);
  });

  it("Router-Fehler stoppt SOFORT mit echtem Grund statt 3-Fehler-Folge", async () => {
    setLokal(false); // Ollama down, keine Cloud konfiguriert → Router wirft
    const db = frischeDb();
    const a = await laufe(db, "kurz zusammenfassen", fakeKi(["x"]));
    expect(a.status).toBe("gestoppt");
    expect(a.stoppGrund).toMatch(/Keine KI erreichbar/);
    expect(a.zyklen).toBe(0); // kein Zyklus verbrannt
  });

  it("Kritischer Plan-Schritt hält VOR der Ausführung am Gate (typ schritt)", async () => {
    setLokal(true);
    const db = frischeDb();
    const a = await laufe(db, "Projekt aufräumen", fakeKi(["Alte Dateien löschen"]));
    expect(a.status).toBe("warte_gate");
    const gate = leseLoop(db).gate.find((g) => g.aufgabeId === a.id);
    expect(gate?.typ).toBe("schritt");
    expect(gate?.grund).toMatch(/kritisch/);
  });

  it("3 Fehler in Folge (Validator lehnt jede Antwort ab) → Status fehler", async () => {
    setLokal(true);
    const db = frischeDb();
    const a = await laufe(db, "Fasse meine Woche zusammen", fakeKi(["Schritt A"], "nein")); // <20 Zeichen → Validator ablehnt
    expect(a.status).toBe("fehler");
    expect(a.stoppGrund).toMatch(/Fehler in Folge/);
  });

  it("Not-Aus hält den Lauf sofort an", async () => {
    setLokal(true);
    const db = frischeDb();
    setzeNotAus(true)(db);
    const a = await laufe(db, "Fasse meine Woche zusammen", fakeKi(["Schritt A"]));
    expect(a.status).toBe("gestoppt");
    expect(a.stoppGrund).toMatch(/Not-Aus/);
  });
});
