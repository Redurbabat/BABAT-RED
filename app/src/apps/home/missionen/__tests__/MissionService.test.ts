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

describe("MissionService — Welle-2-Missionen + Rotation", () => {
  it("Tagebuch-Mission nur bei Tagebuch-Nutzung", () => {
    expect(tagesMissionen({} as DB).some((m) => m.id === "tagebuch")).toBe(false);
    const mit = tagesMissionen({ tagebuch: [{ id: "t", date: "2020-01-01", mood: "", text: "x", dank: "" }] } as unknown as DB);
    expect(mit.some((m) => m.id === "tagebuch")).toBe(true);
  });

  it("Einkauf-Mission erfüllt, wenn alles abgehakt", () => {
    const offen = tagesMissionen({ einkaufsliste: [{ id: "e", name: "M", menge: "1", kat: "", done: false }] } as unknown as DB);
    expect(offen.find((m) => m.id === "einkauf")!.erfuellt).toBe(false);
    const fertig = tagesMissionen({ einkaufsliste: [{ id: "e", name: "M", menge: "1", kat: "", done: true }] } as unknown as DB);
    expect(fertig.find((m) => m.id === "einkauf")!.erfuellt).toBe(true);
  });

  it("nie mehr als 7 Missionen (Tages-Rotation)", () => {
    const voll = {
      tagebuch: [{ id: "t", date: "2020-01-01", mood: "", text: "x", dank: "" }],
      einkaufsliste: [{ id: "e", name: "M", menge: "1", kat: "", done: false }],
      gesundheit: { gewicht: [{ id: "g", date: "2020-01-01", kg: 80 }], schlaf: [{ id: "s", date: "2020-01-01", ein: "", auf: "", einH: 7 }], blutdruck: [{ id: "b", date: "2020-01-01", sys: 120, dia: 80, puls: 60 }], wasser: [], schritte: [{ date: "2020-01-01", n: 100 }], medikamente: [{ id: "m", name: "X", dosis: "", vorrat: 3, proTag: 1 }] },
      ziele: [{ id: "z", txt: "A", kat: "", frist: null, pct: 90, milestones: [], done: false, date: "2020-01-01" }],
    } as unknown as DB;
    expect(tagesMissionen(voll).length).toBeLessThanOrEqual(7);
  });
});
