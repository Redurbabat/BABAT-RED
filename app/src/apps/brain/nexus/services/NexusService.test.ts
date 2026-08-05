import { describe, it, expect } from "vitest";
import { morgenBriefing, verbindungen, briefingAlsText } from "./NexusService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB } from "../../../../database/schema";

/* RED Nexus baut das CEO-Morgenbriefing rein ableitend. Kritisch: die
 * Consent-Matrix — ohne Finanzen-Opt-in erscheint KEINE Bilanz-Zeile. */

function db(consentFinanzen?: boolean): DB {
  const d = createDefaultDB();
  d.redOs = createDefaultRedOs();
  if (consentFinanzen !== undefined) d.redOs.ceoConsent = { finanzen: consentFinanzen, gesundheit: false };
  return d;
}

describe("morgenBriefing", () => {
  it("liefert ein wohlgeformtes Briefing mit Fazit", () => {
    const b = morgenBriefing(db());
    expect(typeof b.gruss).toBe("string");
    expect(typeof b.fazit).toBe("string");
    expect(b.zeilen.length).toBeGreaterThan(0);
    expect(briefingAlsText(b)).toContain("Fazit:");
  });

  it("zeigt die Monats-Bilanz nur mit Finanzen-Consent (Datenschutz)", () => {
    const ohne = morgenBriefing(db(false));
    expect(ohne.zeilen.some((z) => z.includes("Monats-Bilanz"))).toBe(false);
    const mit = morgenBriefing(db(true));
    expect(mit.zeilen.some((z) => z.includes("Monats-Bilanz"))).toBe(true);
  });
});

describe("verbindungen", () => {
  it("liefert höchstens 6 Zusammenhänge, dringliche zuerst", () => {
    const v = verbindungen(db());
    expect(Array.isArray(v)).toBe(true);
    expect(v.length).toBeLessThanOrEqual(6);
    for (let i = 1; i < v.length; i++) {
      expect(Number(v[i - 1].dringlich)).toBeGreaterThanOrEqual(Number(v[i].dringlich));
    }
  });
});
