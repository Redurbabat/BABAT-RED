import { describe, it, expect } from "vitest";
import { baueMuseum } from "./MuseumService";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, Ziel } from "../../../../database/schema";

/* RED Museum sammelt Trophäen rein abgeleitet aus echten Daten. Tests sichern:
 * nur Exponate mit Wert > 0, Rang aus Punkten, Wachstum mit erreichten Zielen. */

function ziel(p: Partial<Ziel>): Ziel {
  return {
    id: p.id ?? "z1", txt: p.txt ?? "Ziel", kat: "allgemein", frist: null,
    pct: p.pct ?? 100, milestones: p.milestones ?? [], done: p.done ?? false, date: "2026-01-01",
  };
}

function db(ziele: Ziel[]): DB {
  const d = createDefaultDB();
  d.ziele = ziele;
  return d;
}

describe("baueMuseum", () => {
  it("liefert eine gültige Trophäenhalle mit sauberen Exponaten", () => {
    const m = baueMuseum(createDefaultDB());
    expect(typeof m.rang).toBe("string");
    expect(m.punkte).toBeGreaterThanOrEqual(0);
    // Nur Exponate mit echtem Wert werden ausgestellt.
    expect(m.exponate.every((e) => e.wert > 0)).toBe(true);
    expect(m.exponate.some((e) => e.titel === "Erreichte Ziele")).toBe(false);
  });

  it("stellt erreichte Ziele aus und erhöht die Punktzahl", () => {
    const leer = baueMuseum(createDefaultDB());
    const m = baueMuseum(db([ziel({ id: "a", done: true }), ziel({ id: "b", done: true })]));
    const zieleExponat = m.exponate.find((e) => e.titel === "Erreichte Ziele")!;
    expect(zieleExponat).toBeTruthy();
    expect(zieleExponat.wert).toBe(2);
    expect(m.punkte).toBeGreaterThan(leer.punkte);
  });
});
