import { describe, it, expect } from "vitest";
import { baueMentorFragen, mentorIcon } from "./MentorService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz, Ziel } from "../../../../database/schema";

/* AI Mentor stellt sokratische Fragen, rein abgeleitet aus Themen/Lücken/Zielen.
 * Tests sichern: die Fragen-Arten entstehen aus den richtigen Anlässen, der
 * Leerzustand liefert nichts, das Limit greift. */

const HEUTE = new Date("2026-03-10T12:00:00.000Z");

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: p.erstellt ?? "2026-03-01T00:00:00.000Z", geaendert: p.geaendert ?? "2026-03-01T00:00:00.000Z",
  };
}

function ziel(p: Partial<Ziel>): Ziel {
  return {
    id: p.id ?? "z1", txt: p.txt ?? "", kat: "allgemein", frist: null,
    pct: 0, milestones: [], done: p.done ?? false, date: "2026-01-01",
  };
}

function db(notizen: WissenNotiz[], ziele: Ziel[] = []): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  d.ziele = ziele;
  return d;
}

describe("baueMentorFragen", () => {
  it("liefert nichts ohne Notizen und Ziele", () => {
    expect(baueMentorFragen(db([]), HEUTE)).toEqual([]);
  });

  it("erzeugt Vertiefungs-, Lücken- und Ziel-Fragen aus den passenden Anlässen", () => {
    const fragen = baueMentorFragen(db([
      notiz({ id: "n1", titel: "A", inhalt: "#produkt Wir bauen. [[FehltGhost]]" }),
      notiz({ id: "n2", titel: "B", inhalt: "#produkt mehr Text" }),
      notiz({ id: "n3", titel: "C", inhalt: "#idee einzeln" }),
    ], [ziel({ txt: "Launch schaffen" })]));

    expect(fragen.some((f) => f.art === "vertiefen" && f.frage.includes("produkt"))).toBe(true);
    expect(fragen.some((f) => f.art === "luecke" && f.frage.includes("FehltGhost"))).toBe(true);
    expect(fragen.some((f) => f.art === "ziel" && f.frage.includes("Launch schaffen"))).toBe(true);
  });

  it("respektiert das Limit", () => {
    const fragen = baueMentorFragen(db([
      notiz({ id: "n1", titel: "A", inhalt: "#produkt Text" }),
      notiz({ id: "n2", titel: "B", inhalt: "#idee Text" }),
    ]), HEUTE, 2);
    expect(fragen.length).toBeLessThanOrEqual(2);
  });

  it("liefert für jede Frage-Art ein Icon", () => {
    expect(mentorIcon("ziel")).toBe("🎯");
    expect(mentorIcon("luecke")).toBe("🕳");
    expect(mentorIcon("widerspruch")).toBe("⚖️");
    expect(mentorIcon("chance")).toBe("💡");
  });

  it("fordert bei einem inneren Widerspruch zum Nachdenken auf", () => {
    const fragen = baueMentorFragen(db([
      notiz({ id: "a", titel: "Für Remote", inhalt: "#remote Das ist gut, sinnvoll, dafür." }),
      notiz({ id: "b", titel: "Gegen Remote", inhalt: "#remote Das ist schlecht, riskant, dagegen." }),
      notiz({ id: "c", titel: "Füllnotiz", inhalt: "#anderes neutraler Text" }),
    ]), HEUTE);
    expect(fragen.some((f) => f.art === "widerspruch" && f.frage.includes("remote"))).toBe(true);
  });

  it("regt aus einer Projekt-Combo eine Chancen-Frage an", () => {
    const fragen = baueMentorFragen(db([
      notiz({ id: "a", titel: "Solar Projekt", inhalt: "---\ntyp: project\n---\n\nphotovoltaik batterie speicher" }),
      notiz({ id: "b", titel: "Speicher Ausbau", inhalt: "---\ntyp: project\n---\n\nbatterie speicher photovoltaik" }),
    ]), HEUTE);
    expect(fragen.some((f) => f.art === "chance")).toBe(true);
  });
});
