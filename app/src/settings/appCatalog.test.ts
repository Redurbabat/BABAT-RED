import { describe, expect, it } from "vitest";
import {
  BEREICH_APPS,
  bereichAppVonTab,
  istTabInBereich,
  normalisiereBereichTab,
} from "./appCatalog";

describe("appCatalog", () => {
  it("führt jeden Navigationsbereich genau einmal als App", () => {
    expect(BEREICH_APPS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(BEREICH_APPS.map((app) => app.id)).size).toBe(BEREICH_APPS.length);
  });

  it("normalisiert alte Modul-Apps auf die Bereichs-Startseite", () => {
    expect(normalisiereBereichTab("gym")).toBe("health");
    expect(normalisiereBereichTab("notizen")).toBe("knowledge");
  });

  it("erkennt interne und fremde Navigation", () => {
    expect(istTabInBereich("gym", "health")).toBe(true);
    expect(istTabInBereich("finance", "health")).toBe(false);
    expect(bereichAppVonTab("gym").id).toBe("health");
  });
});
