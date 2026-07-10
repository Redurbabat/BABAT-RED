import { describe, expect, it } from "vitest";
import { editDistance, normAntwort, regexEscape } from "../text";
import { iso } from "../date";
import { calcStreak, istAktivAm } from "../../apps/projects/gewohnheiten/services/GewohnheitenService";

describe("utils/text", () => {
  it("regexEscape macht Sonderzeichen-Wörter RegExp-sicher (Sprachlabor-Crash-Fix)", () => {
    const wort = "gel (Volk)";
    expect(() => new RegExp(regexEscape(wort), "i")).not.toThrow();
    expect(new RegExp(regexEscape(wort), "i").test("Das Wort gel (Volk) steht im Satz")).toBe(true);
  });

  it("editDistance: Levenshtein von Hand nachgerechnet", () => {
    expect(editDistance("nan", "nan")).toBe(0);
    expect(editDistance("nan", "nen")).toBe(1);
    expect(editDistance("av", "avê")).toBe(1);
    expect(editDistance("roj", "rojava")).toBe(3);
  });

  it("normAntwort ist tolerant gegen Groß/Klein und Randleerzeichen", () => {
    expect(normAntwort("  Nan ")).toBe(normAntwort("nan"));
  });
});

describe("utils/date iso() — lokale Tagesgrenze", () => {
  it("nutzt die LOKALE Tagesgrenze, nicht UTC (Audit-Regel)", () => {
    // 00:30 lokal am 10.07. muss 2026-07-10 ergeben — toISOString() wäre je
    // nach Zeitzone der Vortag.
    const d = new Date(2026, 6, 10, 0, 30);
    expect(iso(d)).toBe("2026-07-10");
  });
});

describe("GewohnheitenService — Streak-Fairness (reine Logik)", () => {
  const heute = new Date();
  const tag = (minus: number) => { const d = new Date(heute); d.setDate(d.getDate() - minus); return iso(d); };

  it("Skip-Tage (#354) reißen die Streak nicht", () => {
    // gestern geskippt (krank), davor 2× abgehakt, heute offen → Streak 2
    const g = { checks: [tag(3), tag(2)], skips: [{ datum: tag(1), grund: "krank" }] };
    expect(calcStreak(g)).toBe(2);
  });

  it("ohne Skip reißt ein Loch die Streak", () => {
    const g = { checks: [tag(3), tag(2)] }; // gestern Loch
    expect(calcStreak(g)).toBe(0);
  });

  it("istAktivAm: leeres tage-Feld heißt täglich", () => {
    expect(istAktivAm({}, heute)).toBe(true);
    expect(istAktivAm({ tage: [heute.getDay()] }, heute)).toBe(true);
    expect(istAktivAm({ tage: [(heute.getDay() + 1) % 7] }, heute)).toBe(false);
  });
});
