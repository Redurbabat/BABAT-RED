import { describe, it, expect, beforeEach } from "vitest";
import { getAppFavoriten, istAppFavorit, toggleAppFavorit } from "./appFavoriten";

beforeEach(() => {
  try { localStorage.removeItem("redOs.appFavoriten"); } catch { /* ignore */ }
  // Store auf Standard zurück (die 4) — durch Entfernen + erneutes Toggle-Roundtrip
  for (const t of [...getAppFavoriten()]) toggleAppFavorit(t);          // alle lösen
  for (const t of ["kalender", "knowledge", "learning", "health"] as const) toggleAppFavorit(t); // Standard herstellen
});

describe("appFavoriten", () => {
  it("kennt die 4 Standard-Apps", () => {
    expect(istAppFavorit("kalender")).toBe(true);
    expect(istAppFavorit("health")).toBe(true);
  });

  it("toggle heftet an und löst (persistiert)", () => {
    expect(istAppFavorit("kino")).toBe(false);
    expect(toggleAppFavorit("kino")).toBe(true);
    expect(istAppFavorit("kino")).toBe(true);
    expect(JSON.parse(localStorage.getItem("redOs.appFavoriten")!)).toContain("dashboard");
    expect(toggleAppFavorit("kino")).toBe(false);
    expect(istAppFavorit("kino")).toBe(false);
  });

  it("Reihenfolge: neu angeheftete hinten", () => {
    toggleAppFavorit("kino");
    expect(getAppFavoriten().at(-1)).toBe("dashboard");
  });

  it("normalisiert alte Modul-Favoriten auf ihre Bereichs-App", () => {
    toggleAppFavorit("gym");
    expect(istAppFavorit("health")).toBe(false);
    toggleAppFavorit("gym");
    expect(istAppFavorit("health")).toBe(true);
  });
});
