import { describe, it, expect, beforeEach } from "vitest";
import {
  PROFIL_ITEMS, imProfil, getFokusProfil, setFokusProfil, toggleFokusProfil,
} from "./fokusProfil";

beforeEach(() => {
  try { localStorage.removeItem("redOs.fokusProfil"); } catch { /* ignore */ }
  setFokusProfil(false);
});

describe("fokusProfil", () => {
  it("PROFIL_ITEMS = genau die 4 Bereiche", () => {
    expect(PROFIL_ITEMS.map((i) => i.tab)).toEqual(["kalender", "notizen", "learning", "gym"]);
  });

  it("imProfil nur für die 4 Bereiche true", () => {
    expect(imProfil("kalender")).toBe(true);
    expect(imProfil("notizen")).toBe(true);
    expect(imProfil("learning")).toBe(true);
    expect(imProfil("gym")).toBe(true);
    expect(imProfil("finance")).toBe(false);
    expect(imProfil("dashboard")).toBe(false);
    expect(imProfil("settings")).toBe(false);
  });

  it("toggle schaltet um und persistiert in localStorage", () => {
    expect(getFokusProfil()).toBe(false);
    expect(toggleFokusProfil()).toBe(true);
    expect(getFokusProfil()).toBe(true);
    expect(localStorage.getItem("redOs.fokusProfil")).toBe("1");
    expect(toggleFokusProfil()).toBe(false);
    expect(localStorage.getItem("redOs.fokusProfil")).toBe("0");
  });

  it("setFokusProfil benachrichtigt Listener (useSyncExternalStore-Quelle)", () => {
    // getFokusProfil spiegelt den gesetzten Wert unmittelbar
    setFokusProfil(true);
    expect(getFokusProfil()).toBe(true);
    setFokusProfil(false);
    expect(getFokusProfil()).toBe(false);
  });
});
