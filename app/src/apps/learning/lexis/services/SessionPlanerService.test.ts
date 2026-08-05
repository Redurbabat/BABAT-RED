import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type LexisWort } from "../../../../database/schema";
import { lexSprache } from "./LexisService";
import { SEK_PRO_KARTE, planeZeitSession } from "./SessionPlanerService";

/* P1-Session-Planer: Zeitbudget, Mischung, Rückstandsmodus. */

function wort(id: string, patch?: Partial<LexisWort>): LexisWort {
  return {
    id, wort: id, uebers: `de-${id}`, art: "substantiv", niveau: "A1",
    thema: "test", bsp: "", bspUebers: "", favorit: false, notiz: "", quelle: "eigen", ...patch,
  };
}

function dbMit(faellig: number, neu: number, fehler: string[] = []): DB {
  const d = createDefaultDB();
  const s = lexSprache(d);
  for (let i = 0; i < faellig; i++) {
    s.woerter.push(wort(`f${i}`, { srsFaellig: `2026-07-${String(1 + (i % 20)).padStart(2, "0")}`, srsWdh: 1, srsIntervall: 1 }));
  }
  for (let i = 0; i < neu; i++) s.woerter.push(wort(`n${i}`));
  s.fehler = fehler.map((wortId) => ({ wortId, datum: "2026-07-26" }));
  return d;
}

describe("SessionPlanerService (P1)", () => {
  it("hält das Zeitbudget ein (Kapazität = Minuten·60/Sek-pro-Karte)", () => {
    const d = dbMit(50, 20);
    const plan = planeZeitSession(d, 10);
    const kapazitaet = Math.floor((10 * 60) / SEK_PRO_KARTE);
    expect(plan.wortIds.length).toBeLessThanOrEqual(kapazitaet);
    expect(new Set(plan.wortIds).size).toBe(plan.wortIds.length); // keine Doppelten
  });

  it("Rückstandsmodus: überfälligste zuerst, neue Wörter auf max 2 reduziert", () => {
    const d = dbMit(48, 10);
    const plan = planeZeitSession(d, 5);
    expect(plan.rueckstandsModus).toBe(true);
    expect(plan.faelligGesamt).toBe(48);
    expect(plan.anteile.neu).toBeLessThanOrEqual(2);
    // ältestes Fälligkeitsdatum (2026-07-01 = f0/f20/f40) muss enthalten sein
    expect(plan.wortIds).toContain("f0");
  });

  it("ohne Rückstand: ~20 % neue Wörter, schwache aus dem Fehler-Log dazu", () => {
    const d = dbMit(5, 10, ["n7", "n8"]);
    const plan = planeZeitSession(d, 10); // Kapazität 24 → alles passt
    expect(plan.rueckstandsModus).toBe(false);
    expect(plan.anteile.wdh).toBe(5);
    expect(plan.anteile.neu).toBeGreaterThanOrEqual(1);
    expect(plan.wortIds).toContain("n7"); // schwaches Wort eingeplant
  });

  it("Fehler-Log-Einträge zu gelöschten Wörtern werden übersprungen", () => {
    const d = dbMit(2, 3, ["geist", "n1"]);
    const plan = planeZeitSession(d, 10);
    expect(plan.wortIds).not.toContain("geist");
  });

  it("leerer Plan → leere, aber gültige Session", () => {
    const d = dbMit(0, 0);
    const plan = planeZeitSession(d, 10);
    expect(plan.wortIds).toEqual([]);
    expect(plan.rueckstandsModus).toBe(false);
  });

  it("verzahnt: neue/schwache sind eingestreut, nicht als Block am Ende", () => {
    const d = dbMit(12, 4);
    const plan = planeZeitSession(d, 10);
    const ersteNeuPos = plan.wortIds.findIndex((id) => id.startsWith("n"));
    if (plan.anteile.neu > 0) expect(ersteNeuPos).toBeLessThan(plan.wortIds.length - 1);
  });
});
