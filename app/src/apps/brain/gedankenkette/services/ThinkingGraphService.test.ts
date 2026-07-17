import { describe, it, expect } from "vitest";
import { baueGedankenketten } from "./ThinkingGraphService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Thinking Graph baut aus [[Wikilinks]] + Erstellungs-Reihenfolge Gedanken-
 * Ketten (A führte zu B führte zu C). Tests sichern Ketten-Bildung,
 * chronologische Reihenfolge, Ursprungs-Zählung und Zyklen-Sicherheit. */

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

describe("baueGedankenketten", () => {
  it("liefert leere Ketten ohne Notizen", () => {
    const r = baueGedankenketten(db([]));
    expect(r.ketten).toEqual([]);
    expect(r.ursprunge).toBe(0);
  });

  it("baut eine chronologische Kette A→B→C aus Links + Zeit", () => {
    const r = baueGedankenketten(db([
      notiz({ id: "a", titel: "A", erstellt: "2026-01-01T00:00:00.000Z" }),
      notiz({ id: "b", titel: "B", erstellt: "2026-02-01T00:00:00.000Z", inhalt: "[[A]]" }),
      notiz({ id: "c", titel: "C", erstellt: "2026-03-01T00:00:00.000Z", inhalt: "[[B]]" }),
    ]));
    expect(r.ursprunge).toBe(1);
    expect(r.ketten).toHaveLength(1);
    expect(r.ketten[0].laenge).toBe(3);
    expect(r.ketten[0].glieder.map((n) => n.titel)).toEqual(["A", "B", "C"]);
  });

  it("bildet keine Kette bei wechselseitigen Links (Zyklus-sicher)", () => {
    const r = baueGedankenketten(db([
      notiz({ id: "x", titel: "X", erstellt: "2026-01-01T00:00:00.000Z", inhalt: "[[Y]]" }),
      notiz({ id: "y", titel: "Y", erstellt: "2026-01-01T00:00:00.000Z", inhalt: "[[X]]" }),
    ]));
    // Beide haben einen Vorfahr → kein Ursprung → keine Kette, kein Hänger.
    expect(r.ketten).toEqual([]);
  });
});
