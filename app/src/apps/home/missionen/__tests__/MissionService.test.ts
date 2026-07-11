import { describe, it, expect } from "vitest";
import { tagesMissionen } from "../MissionService";
import { iso } from "../../../../utils/date";
import type { DB } from "../../../../database/schema";

function db(atlas: Record<string, unknown>): DB {
  return { atlas } as unknown as DB;
}

describe("MissionService — Atlas-Anbindung (AT-097)", () => {
  it("ohne Atlas-Nutzung erscheint KEINE Atlas-Mission", () => {
    const m = tagesMissionen({} as DB);
    expect(m.some((x) => x.id === "atlas")).toBe(false);
  });

  it("mit gelernten Ländern erscheint die Atlas-Mission (offen)", () => {
    const m = tagesMissionen(db({ weltGelernt: ["CHE", "DEU"] }));
    const atlas = m.find((x) => x.id === "atlas");
    expect(atlas).toBeDefined();
    expect(atlas!.erfuellt).toBe(false);
    expect(atlas!.detail).toMatch(/2 Länder/);
  });

  it("mit heutiger Lernaktivität ist die Atlas-Mission erfüllt", () => {
    const heute = iso(new Date());
    const m = tagesMissionen(db({ weltGelernt: ["CHE"], weltAktivTage: [heute] }));
    const atlas = m.find((x) => x.id === "atlas");
    expect(atlas).toBeDefined();
    expect(atlas!.erfuellt).toBe(true);
  });

  it("offene Fehler-Länder allein aktivieren die Atlas-Mission ebenfalls", () => {
    const m = tagesMissionen(db({ weltFehler: ["JPN"] }));
    const atlas = m.find((x) => x.id === "atlas");
    expect(atlas).toBeDefined();
    expect(atlas!.detail).toMatch(/1 Fehler offen/);
  });
});
