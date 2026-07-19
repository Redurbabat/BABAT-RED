import { describe, expect, it } from "vitest";
import { LESE_BIBLIOTHEK } from "./leseBibliothek";

/* Integritäts-Wächter der Lese-Bibliothek (Inhalts-Welle L7):
 * eindeutige Ids, gültige Niveaus, keine leeren Texte, Mindestbestand. */

describe("Lese-Bibliothek", () => {
  it("hat eindeutige Text-Ids", () => {
    const ids = LESE_BIBLIOTHEK.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("hat gültige Niveaus und nicht-leere Inhalte", () => {
    for (const t of LESE_BIBLIOTHEK) {
      expect(["A1", "A2", "B1"]).toContain(t.niveau);
      expect(t.titel.trim().length, `Leerer Titel bei ${t.id}`).toBeGreaterThan(2);
      expect(t.text.trim().length, `Zu kurzer Text bei ${t.id}`).toBeGreaterThan(100);
      expect(t.text.split("\n").length, `Text ${t.id} sollte mehrzeilig sein`).toBeGreaterThanOrEqual(4);
    }
  });

  it("wächst nie unter den Bestand der Welle L7 zurück", () => {
    expect(LESE_BIBLIOTHEK.length).toBeGreaterThanOrEqual(24);
    expect(LESE_BIBLIOTHEK.filter((t) => t.niveau === "A1").length).toBeGreaterThanOrEqual(7);
    expect(LESE_BIBLIOTHEK.filter((t) => t.niveau === "B1").length).toBeGreaterThanOrEqual(7);
  });
});
