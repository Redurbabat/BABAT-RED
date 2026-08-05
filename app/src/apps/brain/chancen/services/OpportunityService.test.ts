import { describe, it, expect } from "vitest";
import { findeChancen } from "./OpportunityService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz, Ziel } from "../../../../database/schema";

/* Opportunity Engine verbindet offene Ziele mit passenden Notizen/Personen
 * (Begriffs-Overlap) und findet Projekt-Combos. Tests sichern die drei Chancen-
 * Typen und den Ausschluss erledigter Ziele. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: p.erstellt ?? "2026-01-01T00:00:00.000Z", geaendert: p.geaendert ?? "2026-01-01T00:00:00.000Z",
  };
}

function ziel(p: Partial<Ziel>): Ziel {
  return {
    id: p.id ?? "z1", txt: p.txt ?? "", kat: p.kat ?? "allgemein", frist: p.frist ?? null,
    pct: p.pct ?? 0, milestones: p.milestones ?? [], done: p.done ?? false, date: p.date ?? "2026-01-01",
  };
}

function db(notizen: WissenNotiz[], ziele: Ziel[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  d.ziele = ziele;
  return d;
}

describe("findeChancen", () => {
  it("liefert nichts ohne Ziele und Notizen", () => {
    expect(findeChancen(db([], []))).toEqual([]);
  });

  it("verknüpft ein offenes Ziel mit einer thematisch passenden Notiz", () => {
    const c = findeChancen(db([
      notiz({ id: "n", titel: "Elektriker Lernplan" }),
    ], [ziel({ txt: "Elektriker Prüfung planen" })]));
    const zn = c.find((x) => x.typ === "ziel-notiz")!;
    expect(zn).toBeTruthy();
    expect(zn.titel).toContain("Elektriker Lernplan");
    expect(zn.tabZiel).toBe("wissen");
  });

  it("schlägt eine passende Person zum Ziel vor", () => {
    const c = findeChancen(db([
      notiz({ id: "p", titel: "Herr Elektro Meister", inhalt: "---\ntyp: person\n---\n\nelektriker Kontakt" }),
    ], [ziel({ txt: "Elektriker Prüfung planen" })]));
    const zp = c.find((x) => x.typ === "ziel-person")!;
    expect(zp).toBeTruthy();
    expect(zp.titel).toContain("Herr Elektro Meister");
    expect(zp.tabZiel).toBe("ziele");
  });

  it("findet Projekt-Combos mit mindestens zwei gemeinsamen Begriffen", () => {
    const c = findeChancen(db([
      notiz({ id: "a", titel: "Solar Projekt", inhalt: "---\ntyp: project\n---\n\nphotovoltaik batterie speicher" }),
      notiz({ id: "b", titel: "Speicher Ausbau", inhalt: "---\ntyp: project\n---\n\nbatterie speicher photovoltaik" }),
    ], []));
    const combo = c.find((x) => x.typ === "projekt-combo")!;
    expect(combo).toBeTruthy();
    expect(combo.titel).toContain("Solar Projekt");
    expect(combo.titel).toContain("Speicher Ausbau");
  });

  it("ignoriert bereits erledigte Ziele", () => {
    const c = findeChancen(db([
      notiz({ id: "n", titel: "Elektriker Lernplan" }),
    ], [ziel({ txt: "Elektriker Prüfung planen", done: true })]));
    expect(c.filter((x) => x.typ.startsWith("ziel-"))).toEqual([]);
  });
});
