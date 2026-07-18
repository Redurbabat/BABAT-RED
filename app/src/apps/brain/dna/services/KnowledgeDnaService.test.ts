import { describe, it, expect } from "vitest";
import { baueKnowledgeDna } from "./KnowledgeDnaService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Knowledge DNA (Denk-Profil) ist rein abgeleitet & deterministisch. Tests
 * sichern Themen-Trend (jung↔alt), Denkstil-Verteilung, Verbindungszählung und
 * die „So denkst du"-Zusammenfassung. */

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

const BASIS = () => [
  notiz({ id: "d1", titel: "Entscheidung A", inhalt: "---\ntyp: decision\n---\n\n#arbeit Text A", geaendert: "2026-03-05T00:00:00.000Z" }),
  notiz({ id: "d2", titel: "Entscheidung B", inhalt: "---\ntyp: decision\n---\n\n#arbeit siehe [[Entscheidung A]]", geaendert: "2026-03-06T00:00:00.000Z" }),
  notiz({ id: "p3", titel: "Projekt C", inhalt: "---\ntyp: project\n---\n\n#hobby altes Thema", geaendert: "2024-01-01T00:00:00.000Z" }),
  notiz({ id: "b4", titel: "Buch X", inhalt: "---\ntyp: book\n---\n\n#lesen" }),
  notiz({ id: "pe5", titel: "Person Y", inhalt: "---\ntyp: person\n---\n\n#kontakt" }),
];

describe("baueKnowledgeDna", () => {
  it("liefert einen einladenden Leerzustand ohne Notizen", () => {
    const dna = baueKnowledgeDna(db([]), HEUTE);
    expect(dna.gesamt).toBe(0);
    expect(dna.zusammenfassung).toContain("Noch keine Notizen");
  });

  it("zählt nur echte Verbindungen auf existierende Titel", () => {
    const dna = baueKnowledgeDna(db(BASIS()), HEUTE);
    expect(dna.gesamt).toBe(5);
    expect(dna.verbindungen).toBe(1); // d2 → [[Entscheidung A]]
    expect(dna.dichte).toBeCloseTo(0.2, 5);
  });

  it("erkennt wachsende vs. abklingende Themen am Alter", () => {
    const dna = baueKnowledgeDna(db(BASIS()), HEUTE);
    const arbeit = dna.themen.find((t) => t.tag === "arbeit")!;
    const hobby = dna.themen.find((t) => t.tag === "hobby")!;
    expect(arbeit.anzahl).toBe(2);
    expect(arbeit.trend).toBe("wachsend");
    expect(hobby.trend).toBe("abklingend");
  });

  it("verteilt Denkstile nach Notiz-Typ (Decision dominiert)", () => {
    const dna = baueKnowledgeDna(db(BASIS()), HEUTE);
    expect(dna.denkstile[0].typ).toBe("decision");
    expect(dna.denkstile[0].anzahl).toBe(2);
    expect(dna.denkstile[0].anteil).toBe(40);
  });

  it("sammelt Bücher und Personen nach Typ", () => {
    const dna = baueKnowledgeDna(db(BASIS()), HEUTE);
    expect(dna.buecher.map((n) => n.id)).toEqual(["b4"]);
    expect(dna.personen.map((n) => n.id)).toEqual(["pe5"]);
  });

  it("fasst die stärksten Signale in einem Satz zusammen", () => {
    const dna = baueKnowledgeDna(db(BASIS()), HEUTE);
    expect(dna.zusammenfassung).toContain("#arbeit");
    expect(dna.zusammenfassung).toContain("Decision");
  });
});
