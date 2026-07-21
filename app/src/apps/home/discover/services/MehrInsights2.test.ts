import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { mehrEntdeckungen2 } from "./MehrInsights2";

const HEUTE = "2026-07-21";
function vorTagen(n: number): string { const d = new Date(`${HEUTE}T00:00:00`); d.setDate(d.getDate() - n); return iso(d); }
function db(patch: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  patch(d);
  return d;
}
const hat = (d: DB, icon: string) => mehrEntdeckungen2(d, HEUTE).some((e) => e.icon === icon);

describe("mehrEntdeckungen2 (R2 Welle 3)", () => {
  it("frische DB meldet nichts", () => {
    expect(mehrEntdeckungen2(createDefaultDB(), HEUTE)).toHaveLength(0);
  });

  it("🔥 Streak in Gefahr: lange Serie, heute noch offen", () => {
    const checks = [vorTagen(1), vorTagen(2), vorTagen(3), vorTagen(4)]; // 4 Tage bis gestern, heute offen
    const d = db((x) => { x.gewohnheiten = [{ id: "g1", name: "Sport", ico: "🏋️", checks }]; });
    expect(hat(d, "🔥")).toBe(true);
    // heute schon abgehakt → keine Gefahr
    const d2 = db((x) => { x.gewohnheiten = [{ id: "g1", name: "Sport", ico: "🏋️", checks: [...checks, HEUTE] }]; });
    expect(hat(d2, "🔥")).toBe(false);
  });

  it("🎒 viele fällige Karten (> 20)", () => {
    const d = db((x) => {
      x.flashcards = Array.from({ length: 25 }, (_, i) => ({ id: `c${i}`, front: "a", back: "b", fach: "", tags: [], srsWdh: 0, srsFaellig: vorTagen(1), fsrsFaellig: vorTagen(1) } as never));
    });
    expect(hat(d, "🎒")).toBe(true);
  });

  it("🌡 letzter Blutdruck erhöht", () => {
    const d = db((x) => { x.gesundheit.blutdruck = [{ id: "b1", date: vorTagen(1), sys: 150, dia: 95, puls: 70 }]; });
    expect(hat(d, "🌡")).toBe(true);
    const d2 = db((x) => { x.gesundheit.blutdruck = [{ id: "b1", date: vorTagen(1), sys: 120, dia: 78, puls: 70 }]; });
    expect(hat(d2, "🌡")).toBe(false);
  });

  it("🎯 offenes Ziel ohne Frist", () => {
    const d = db((x) => { x.ziele = [{ id: "z1", txt: "Buch", kat: "", frist: null, pct: 10, milestones: [], done: false, date: HEUTE }]; });
    const e = mehrEntdeckungen2(d, HEUTE).find((x) => x.icon === "🎯");
    expect(e).toBeTruthy();
    expect(e!.titel).toContain("Buch");
  });
});
