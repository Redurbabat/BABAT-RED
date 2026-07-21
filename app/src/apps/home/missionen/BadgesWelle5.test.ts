import { describe, expect, it } from "vitest";
import { createDefaultDB, type DB, type RedOs } from "../../../database/schema";
import { badges } from "./MissionService";

function db(patch: (d: DB) => void): DB {
  const d = createDefaultDB();
  if (!d.redOs) d.redOs = {} as RedOs;
  patch(d);
  return d;
}

describe("badges — Welle-5-Erweiterung", () => {
  it("frische DB: neue Badges vorhanden, aber nicht erreicht", () => {
    const alle = badges(createDefaultDB());
    const ids = alle.map((b) => b.id);
    for (const id of ["leseratte", "chronist", "netzwerker", "hydriert", "sparer", "zielstrebig", "gewohnheitstier", "kartensammler", "vernetzt", "archivar"]) {
      expect(ids).toContain(id);
    }
    expect(alle.find((b) => b.id === "leseratte")!.erreicht).toBe(false);
  });

  it("📚 Leseratte erreicht bei 5 gelesenen Büchern", () => {
    const d = db((x) => { x.buecher = Array.from({ length: 5 }, (_, i) => ({ id: `b${i}`, titel: `T${i}`, autor: "", status: "gelesen" as const, seiten: 1, bew: 0, notiz: "", date: "2026-01-01" })); });
    expect(badges(d).find((b) => b.id === "leseratte")!.erreicht).toBe(true);
  });

  it("📇 Vernetzt erreicht bei 10 Kontakten", () => {
    const d = db((x) => { x.kontakte = Array.from({ length: 10 }, (_, i) => ({ id: `k${i}`, name: `N${i}`, ico: "", tel: "", email: "", geb: "", gruppe: "", notiz: "" })); });
    expect(badges(d).find((b) => b.id === "vernetzt")!.erreicht).toBe(true);
  });

  it("🎯 Zielstrebig zählt nur abgeschlossene Ziele", () => {
    const d = db((x) => {
      x.ziele = [
        { id: "z1", txt: "A", kat: "", frist: null, pct: 100, milestones: [], done: true, date: "2026-01-01" },
        { id: "z2", txt: "B", kat: "", frist: null, pct: 100, milestones: [], done: true, date: "2026-01-01" },
        { id: "z3", txt: "C", kat: "", frist: null, pct: 50, milestones: [], done: false, date: "2026-01-01" },
      ];
    });
    const b = badges(d).find((x) => x.id === "zielstrebig")!;
    expect(b.ist).toBe(2);
    expect(b.erreicht).toBe(false);
  });
});
