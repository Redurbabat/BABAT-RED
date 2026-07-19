import { describe, expect, it } from "vitest";
import { KARTEN_PAKETE } from "./kartenBibliothek";

/* Integritäts-Wächter der Karten-Bibliothek (Inhalts-Wellen 2026-07-18):
 * eindeutige Paket-Ids, eindeutige Fragen JE Paket, keine leeren Seiten,
 * Mindestbestand — damit Ausbau-Wellen die Bibliothek nie still beschädigen. */

describe("Karten-Bibliothek", () => {
  it("hat eindeutige Paket-Ids", () => {
    const ids = KARTEN_PAKETE.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("hat in jedem Paket eindeutige Fragen (Duplikat-Schutz-Basis)", () => {
    for (const p of KARTEN_PAKETE) {
      const fronts = p.karten.map((k) => k.f.trim().toLowerCase());
      const doppelt = fronts.filter((f, i) => fronts.indexOf(f) !== i);
      expect(doppelt, `Paket ${p.id} hat doppelte Fragen: ${doppelt.slice(0, 3).join(" | ")}`).toEqual([]);
    }
  });

  it("hat keine leeren Vorder-/Rückseiten und sinnvolle Mindestlängen", () => {
    for (const p of KARTEN_PAKETE) {
      expect(p.karten.length, `Paket ${p.id} ist leer`).toBeGreaterThan(0);
      for (const k of p.karten) {
        expect(k.f.trim().length, `Leere Frage in ${p.id}`).toBeGreaterThan(4);
        expect(k.b.trim().length, `Leere Antwort in ${p.id} bei: ${k.f.slice(0, 40)}`).toBeGreaterThanOrEqual(1); // "6" (ggT) ist eine legitime Kurzantwort
      }
    }
  });

  it("wächst nie unter den Bestand der Inhalts-Welle L12 zurück", () => {
    const gesamt = KARTEN_PAKETE.reduce((s, p) => s + p.karten.length, 0);
    expect(gesamt).toBeGreaterThanOrEqual(1600);
    expect(KARTEN_PAKETE.length).toBeGreaterThanOrEqual(47);
  });
});
