import { describe, it, expect, beforeEach } from "vitest";
import { getAppVerlauf, merkeApp } from "./appVerlauf";

beforeEach(() => {
  try { localStorage.removeItem("redOs.appVerlauf"); } catch { /* ignore */ }
  // Store leeren, indem 8 Platzhalter durchlaufen … einfacher: direkt localStorage + Modul neu?
  // Der Modul-State bleibt zwischen Tests bestehen — daher hier bewusst über merkeApp normalisieren.
});

describe("appVerlauf", () => {
  it("merkt neueste zuerst und dedupliziert", () => {
    merkeApp("kino");
    merkeApp("rechner");
    merkeApp("kino"); // erneut → nach vorne, keine Dublette
    const v = getAppVerlauf();
    expect(v[0]).toBe("kino");
    expect(v.indexOf("kino")).toBe(v.lastIndexOf("kino")); // nur einmal
    expect(v).toContain("rechner");
  });

  it("kappt auf 8 Einträge", () => {
    for (let i = 0; i < 12; i++) merkeApp(`tab${i}` as never);
    expect(getAppVerlauf().length).toBeLessThanOrEqual(8);
    expect(getAppVerlauf()[0]).toBe("tab11"); // zuletzt gemerkt vorne
  });
});
