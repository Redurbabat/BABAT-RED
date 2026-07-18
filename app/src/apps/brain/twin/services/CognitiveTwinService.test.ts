import { describe, it, expect } from "vitest";
import { baueTwin } from "./CognitiveTwinService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz, Ziel, Gewohnheit } from "../../../../database/schema";

/* Cognitive Twin bündelt die ganze Intelligence-Suite. Tests sichern die
 * Ziel-Gravitation (#21), die Risiko-Ableitung und den Hebel-Fallback. */

const HEUTE = new Date("2026-03-10T12:00:00.000Z");

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: false, vorlage: false,
    erstellt: "2026-03-01T00:00:00.000Z", geaendert: "2026-03-01T00:00:00.000Z",
  };
}
function ziel(p: Partial<Ziel>): Ziel {
  return { id: p.id ?? "z", txt: p.txt ?? "", kat: "allgemein", frist: null, pct: p.pct ?? 0, milestones: [], done: p.done ?? false, date: "2026-01-01" };
}
function gew(name: string): Gewohnheit {
  return { id: "g" + name, name, ico: "✅", checks: [] };
}
function db(notizen: WissenNotiz[], ziele: Ziel[] = [], gewohnheiten: Gewohnheit[] = []): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  d.ziele = ziele;
  d.gewohnheiten = gewohnheiten;
  return d;
}

describe("baueTwin", () => {
  it("liefert einen ruhigen Leerzustand ohne Daten", () => {
    const t = baueTwin(db([]), HEUTE);
    expect(t.gesamtNotizen).toBe(0);
    expect(t.hebel[0].text).toContain("Alles ruhig");
    expect(t.philosophie).toContain("Verlinke");
  });

  it("misst Ziel-Gravitation aus ausgerichteten Gewohnheiten und Notizen", () => {
    const t = baueTwin(db(
      [notiz({ id: "n", titel: "Marathon Trainingsplan" })],
      [ziel({ txt: "Marathon laufen" })],
      [gew("Laufen gehen")],
    ), HEUTE);
    const g = t.gravitation.find((x) => x.ziel === "Marathon laufen")!;
    expect(g.zug).toBeGreaterThan(0);
    expect(g.gewohnheiten.join(" ")).toContain("Laufen gehen");
    expect(g.notizen).toContain("Marathon Trainingsplan");
  });

  it("warnt bei einem Ziel ohne ausgerichtete Aktion", () => {
    const t = baueTwin(db([], [ziel({ txt: "Etwas völlig Unverknüpftes xyz" })]), HEUTE);
    expect(t.risiken.some((r) => r.includes("ohne ausgerichtete"))).toBe(true);
  });

  it("sammelt offene Entscheidungen und kappt die Hebel auf 3", () => {
    const t = baueTwin(db([
      notiz({ id: "d", titel: "Entscheidung X", inhalt: "---\ntyp: decision\nstatus: offen\n---\n\nText" }),
    ]), HEUTE);
    expect(t.entscheidungen.map((n) => n.id)).toContain("d");
    expect(t.hebel.length).toBeLessThanOrEqual(3);
  });
});
