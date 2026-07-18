import { describe, it, expect } from "vitest";
import { findeWissensluecken, fuelleGhost } from "./MissingKnowledgeService";
import { leseRedOs } from "../../wissen/services/WissenService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Missing Knowledge erkennt Ghost-Links, dünne Themen, offene Fragen,
 * wichtig-aber-verstaubte Notizen und Inseln. Tests sichern jede Lücken-Art. */

const HEUTE = new Date("2026-03-10T12:00:00.000Z");

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: p.erstellt ?? "2026-03-01T00:00:00.000Z", geaendert: p.geaendert ?? "2026-03-01T00:00:00.000Z",
  };
}

function db(notizen: WissenNotiz[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  return d;
}

describe("findeWissensluecken", () => {
  it("liefert bei leerem Speicher nur leere Lücken", () => {
    const l = findeWissensluecken(db([]), HEUTE);
    expect(l.gesamt).toBe(0);
    expect(l.ghosts).toEqual([]);
    expect(l.inseln).toEqual([]);
  });

  it("findet Ghost-Links, dünne Themen, offene Fragen und Inseln", () => {
    const l = findeWissensluecken(db([
      notiz({ id: "n1", titel: "Projekt", inhalt: "#arbeit\nWir bauen etwas Grosses.\nSiehe [[Fehlt Noch]].\nWie skalieren wir das?" }),
      notiz({ id: "n2", titel: "Anders", inhalt: "#hobby nur Text" }),
      notiz({ id: "n3", titel: "Mehr Arbeit", inhalt: "#arbeit weiterer Text" }),
    ]), HEUTE);

    expect(l.ghosts).toHaveLength(1);
    expect(l.ghosts[0].ziel).toBe("Fehlt Noch");
    expect(l.ghosts[0].referenzen).toBe(1);
    expect(l.ghosts[0].vonTiteln).toContain("Projekt");

    expect(l.duenneThemen.map((t) => t.tag)).toContain("hobby");
    expect(l.duenneThemen.map((t) => t.tag)).not.toContain("arbeit"); // #arbeit steht in 2 Notizen

    expect(l.offeneFragen.some((f) => f.frage === "Wie skalieren wir das?")).toBe(true);

    const inselIds = l.inseln.map((n) => n.id).sort();
    expect(inselIds).toContain("n2");
    expect(inselIds).toContain("n3");
    expect(inselIds).not.toContain("n1"); // n1 hat einen ausgehenden Link
    expect(l.gesamt).toBeGreaterThan(0);
  });

  it("markiert wichtige aber lange nicht angefasste Notizen als verstaubt", () => {
    const l = findeWissensluecken(db([
      notiz({ id: "hub", titel: "Wichtig", inhalt: "Kern.", geaendert: "2025-01-01T00:00:00.000Z", erstellt: "2025-01-01T00:00:00.000Z" }),
      notiz({ id: "b", titel: "B", inhalt: "[[Wichtig]]", geaendert: "2025-01-02T00:00:00.000Z", erstellt: "2025-01-02T00:00:00.000Z" }),
      notiz({ id: "c", titel: "C", inhalt: "[[Wichtig]]", geaendert: "2025-01-03T00:00:00.000Z", erstellt: "2025-01-03T00:00:00.000Z" }),
    ]), HEUTE);
    const staub = l.verstaubt.find((s) => s.notizId === "hub")!;
    expect(staub).toBeTruthy();
    expect(staub.score).toBeGreaterThanOrEqual(45);
    expect(staub.tage).toBeGreaterThanOrEqual(90);
  });
});

describe("fuelleGhost", () => {
  it("legt die fehlende Notiz mit dem Ziel-Titel im Inbox an", () => {
    const start = db([]);
    fuelleGhost("Neue Idee")(start);
    const angelegt = leseRedOs(start).notizen.find((n) => n.titel === "Neue Idee");
    expect(angelegt).toBeTruthy();
    expect(angelegt!.ordner).toBe("inbox");
  });
});
