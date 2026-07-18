import { describe, it, expect } from "vitest";
import { berechneZins } from "./CompoundService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Compound Interest wertet, wie viele SPÄTER angelegte Notizen auf eine Notiz
 * zurückverweisen (sie hat Denken „ausgelöst"). Tests sichern die Später-vs-
 * Früher-Unterscheidung und die Zins-Formel (erzeugt×2 + gesamt). */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: p.erstellt ?? "2026-01-01T00:00:00.000Z", geaendert: p.geaendert ?? "2026-01-01T00:00:00.000Z",
  };
}

function db(notizen: WissenNotiz[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  return d;
}

describe("berechneZins", () => {
  it("liefert nichts ohne Notizen", () => {
    expect(berechneZins(db([]))).toEqual([]);
  });

  it("zählt spätere Rückverweise als erzeugten Zins, frühere nur als gesamt", () => {
    const z = berechneZins(db([
      notiz({ id: "kern", titel: "Kernidee", erstellt: "2026-01-01T00:00:00.000Z" }),
      notiz({ id: "abl", titel: "Ableitung", erstellt: "2026-03-01T00:00:00.000Z", inhalt: "[[Kernidee]]" }),
      notiz({ id: "ziel", titel: "Zielnotiz", erstellt: "2026-02-01T00:00:00.000Z" }),
      notiz({ id: "frueh", titel: "Älter", erstellt: "2026-01-15T00:00:00.000Z", inhalt: "[[Zielnotiz]]" }),
    ]));
    const kern = z.find((e) => e.notiz.id === "kern")!;
    const ziel = z.find((e) => e.notiz.id === "ziel")!;
    expect(kern.erzeugt).toBe(1);
    expect(kern.gesamt).toBe(1);
    expect(kern.zins).toBe(3);      // 1×2 + 1
    expect(ziel.erzeugt).toBe(0);   // „Älter" ist älter als „Zielnotiz"
    expect(ziel.gesamt).toBe(1);
    expect(ziel.zins).toBe(1);      // 0×2 + 1
  });

  it("nimmt nur Notizen mit Backlinks auf und sortiert nach Zins", () => {
    const z = berechneZins(db([
      notiz({ id: "kern", titel: "Kernidee", erstellt: "2026-01-01T00:00:00.000Z" }),
      notiz({ id: "abl", titel: "Ableitung", erstellt: "2026-03-01T00:00:00.000Z", inhalt: "[[Kernidee]]" }),
      notiz({ id: "ziel", titel: "Zielnotiz", erstellt: "2026-02-01T00:00:00.000Z" }),
      notiz({ id: "frueh", titel: "Älter", erstellt: "2026-01-15T00:00:00.000Z", inhalt: "[[Zielnotiz]]" }),
    ]));
    expect(z.map((e) => e.notiz.id)).toEqual(["kern", "ziel"]); // abl/frueh haben keine Backlinks
  });
});
