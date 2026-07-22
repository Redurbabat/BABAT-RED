import { describe, expect, it } from "vitest";
import { WERKZEUG_KATEGORIEN, alleWerkzeuge } from "./werkzeuge";

describe("Werkzeugkasten-Katalog", () => {
  it("hat Kategorien mit je mindestens einem Werkzeug", () => {
    expect(WERKZEUG_KATEGORIEN.length).toBeGreaterThanOrEqual(5);
    for (const k of WERKZEUG_KATEGORIEN) {
      expect(k.titel.trim().length).toBeGreaterThan(0);
      expect(k.werkzeuge.length).toBeGreaterThan(0);
    }
  });

  it("jedes Werkzeug hat vollständige Felder", () => {
    for (const w of alleWerkzeuge()) {
      expect(w.tab.length).toBeGreaterThan(0);
      expect(w.icon.length).toBeGreaterThan(0);
      expect(w.label.trim().length).toBeGreaterThan(0);
      expect(w.beschreibung.trim().length).toBeGreaterThan(10);
    }
  });

  it("Tab-Ids sind eindeutig (keine Kachel doppelt)", () => {
    const tabs = alleWerkzeuge().map((w) => w.tab);
    expect(new Set(tabs).size).toBe(tabs.length);
  });
});
