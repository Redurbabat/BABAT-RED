import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { mehrEntdeckungen } from "./MehrInsights";

const HEUTE = "2026-07-21";
function vorTagen(n: number): string { const d = new Date(`${HEUTE}T00:00:00`); d.setDate(d.getDate() - n); return iso(d); }

function db(patch: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  patch(d);
  return d;
}

describe("mehrEntdeckungen (Welle 3)", () => {
  it("frische DB meldet NICHTS (kein Nörgeln bei leeren Bereichen)", () => {
    expect(mehrEntdeckungen(createDefaultDB(), HEUTE)).toHaveLength(0);
  });

  it("💧 meldet niedrigen Wasserstand nur bei Trackern", () => {
    // Nutzer trackt Wasser (gestern), heute nur 250 ml → Hinweis
    const d = db((x) => { x.gesundheit.wasser = [{ date: vorTagen(1), ml: 2000 }, { date: HEUTE, ml: 250 }]; });
    expect(mehrEntdeckungen(d, HEUTE).some((e) => e.icon === "💧")).toBe(true);
    // Ziel erreicht → kein Hinweis
    const voll = db((x) => { x.gesundheit.wasser = [{ date: HEUTE, ml: 1500 }]; });
    expect(mehrEntdeckungen(voll, HEUTE).some((e) => e.icon === "💧")).toBe(false);
  });

  it("😴 meldet kurze Nacht (< 6 h)", () => {
    const d = db((x) => { x.gesundheit.schlaf = [{ id: "s1", date: HEUTE, ein: "01:00", auf: "05:30", einH: 4.5 } as never]; });
    expect(mehrEntdeckungen(d, HEUTE).some((e) => e.icon === "😴")).toBe(true);
  });

  it("⚖️ meldet lange nicht erfasstes Gewicht", () => {
    const d = db((x) => { x.gesundheit.gewicht = [{ id: "g1", date: vorTagen(20), kg: 80 }]; });
    expect(mehrEntdeckungen(d, HEUTE).some((e) => e.icon === "⚖️")).toBe(true);
  });

  it("🏁 meldet Ziel-Endspurt (≥ 80 %)", () => {
    const d = db((x) => { x.ziele = [{ id: "z1", txt: "Buch schreiben", kat: "", frist: null, pct: 85, milestones: [], done: false, date: HEUTE }]; });
    const e = mehrEntdeckungen(d, HEUTE).find((x) => x.icon === "🏁");
    expect(e).toBeTruthy();
    expect(e!.titel).toContain("Buch schreiben");
  });

  it("🛒 meldet volle Einkaufsliste (≥ 5)", () => {
    const d = db((x) => { x.einkaufsliste = Array.from({ length: 5 }, (_, i) => ({ id: `e${i}`, name: `Ware ${i}`, menge: "1", kat: "", done: false })); });
    expect(mehrEntdeckungen(d, HEUTE).some((e) => e.icon === "🛒")).toBe(true);
  });

  it("⏰ meldet heute fällige Erinnerung", () => {
    const zeit = Date.parse(`${HEUTE}T09:00:00`);
    const d = db((x) => { x.erinnerungen = [{ id: "r1", text: "Arzt anrufen", zeit, repeat: "einmal", erledigt: false }]; });
    const e = mehrEntdeckungen(d, HEUTE).find((x) => x.icon === "⏰");
    expect(e).toBeTruthy();
    expect(e!.detail).toContain("Arzt");
  });

  it("💰 meldet heutige Ausgaben-Summe", () => {
    const d = db((x) => { x.finanzen.eintraege = [{ id: "f1", betrag: 42, typ: "aus", kat: "Essen", date: HEUTE, note: "", quelle: "" }]; });
    const e = mehrEntdeckungen(d, HEUTE).find((x) => x.icon === "💰");
    expect(e).toBeTruthy();
    expect(e!.titel).toContain("42");
  });
});
