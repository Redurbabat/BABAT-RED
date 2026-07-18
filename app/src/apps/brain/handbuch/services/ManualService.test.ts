import { describe, it, expect } from "vitest";
import { baueHandbuch } from "./ManualService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { WissenNotiz, Ziel, Gewohnheit } from "../../../../database/schema";

/* Personal Operating Manual aggregiert DNA/Energie/Ziele/Gewohnheiten zu „So
 * tickst du". Tests sichern Leerzustand vs. gefüllte Abschnitte. */

const HEUTE = new Date("2026-03-10T12:00:00.000Z");

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: "inbox", favorit: false, vorlage: false,
    erstellt: "2026-03-01T00:00:00.000Z", geaendert: "2026-03-01T00:00:00.000Z",
  };
}
function ziel(txt: string, done = false): Ziel {
  return { id: "z" + txt, txt, kat: "allgemein", frist: null, pct: 0, milestones: [], done, date: "2026-01-01" };
}
function gew(name: string): Gewohnheit {
  return { id: "g" + name, name, ico: "✅", checks: [] };
}

describe("baueHandbuch", () => {
  it("meldet einen Leerzustand ohne Notizen/Gewohnheiten/Ziele", () => {
    const d = createDefaultDB();
    d.redOs = { ...createDefaultRedOs(), notizen: [] };
    const h = baueHandbuch(d, HEUTE);
    expect(h.leer).toBe(true);
    expect(h.abschnitte).toEqual([]);
  });

  it("baut die Kernabschnitte und listet nur offene Ziele", () => {
    const d = createDefaultDB();
    d.redOs = { ...createDefaultRedOs(), notizen: [notiz({ id: "n", titel: "Idee", inhalt: "#produkt Text" })] };
    d.ziele = [ziel("Launch schaffen"), ziel("Schon erledigt", true)];
    d.gewohnheiten = [gew("Lesen")];
    const h = baueHandbuch(d, HEUTE);
    expect(h.leer).toBe(false);
    const titel = h.abschnitte.map((a) => a.titel);
    expect(titel).toContain("So denke ich");
    expect(titel).toContain("Woran ich gerade arbeite");
    const arbeit = h.abschnitte.find((a) => a.titel === "Woran ich gerade arbeite")!;
    expect(arbeit.zeilen.join(" ")).toContain("Launch schaffen");
    expect(arbeit.zeilen.join(" ")).not.toContain("Schon erledigt");
    expect(h.einleitung).toContain("1 Notiz");
  });
});
