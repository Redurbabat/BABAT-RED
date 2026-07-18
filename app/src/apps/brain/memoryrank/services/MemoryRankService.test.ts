import { describe, it, expect } from "vitest";
import { berechneMemoryRank } from "./MemoryRankService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* MemoryRank ist eine reine, deterministische Ableitung (PageRank × Typ ×
 * Frische × Favorit). Diese Tests nageln die Kern-Invarianten fest, damit
 * spätere Schärfungen die Reihenfolge nicht unbemerkt verdrehen. */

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

describe("berechneMemoryRank", () => {
  it("liefert leeres Ergebnis ohne Notizen", () => {
    const r = berechneMemoryRank(db([]), HEUTE);
    expect(r.gesamt).toBe(0);
    expect(r.eintraege).toEqual([]);
    expect(r.heatmap).toEqual([]);
  });

  it("ignoriert Vorlagen", () => {
    const r = berechneMemoryRank(db([
      notiz({ id: "a", titel: "Echt" }),
      notiz({ id: "v", titel: "Vorlage: Daily", vorlage: true }),
    ]), HEUTE);
    expect(r.gesamt).toBe(1);
    expect(r.eintraege.map((e) => e.notiz.id)).toEqual(["a"]);
  });

  it("rankt eine oft verlinkte Hub-Notiz an die Spitze (Score 100)", () => {
    const r = berechneMemoryRank(db([
      notiz({ id: "hub", titel: "Zentrale Idee", inhalt: "Kern." }),
      notiz({ id: "b", titel: "B", inhalt: "siehe [[Zentrale Idee]]" }),
      notiz({ id: "c", titel: "C", inhalt: "auch [[Zentrale Idee]]" }),
      notiz({ id: "d", titel: "D", inhalt: "nochmal [[Zentrale Idee]]" }),
      notiz({ id: "allein", titel: "Allein", inhalt: "keine Links" }),
    ]), HEUTE);
    expect(r.eintraege[0].notiz.id).toBe("hub");
    expect(r.eintraege[0].score).toBe(100);
    const hub = r.eintraege.find((e) => e.notiz.id === "hub")!;
    expect(hub.eingehend).toBe(3);
    const allein = r.eintraege.find((e) => e.notiz.id === "allein")!;
    expect(hub.score).toBeGreaterThan(allein.score);
  });

  it("gewichtet Entscheidungen höher als Dailys (Typ-Gewicht)", () => {
    const r = berechneMemoryRank(db([
      notiz({ id: "dec", titel: "Entscheidung X", inhalt: "---\ntyp: decision\n---\n\nInhalt." }),
      notiz({ id: "day", titel: "Daily 2026-03-01", inhalt: "---\ntyp: daily\n---\n\nInhalt." }),
    ]), HEUTE);
    const dec = r.eintraege.find((e) => e.notiz.id === "dec")!;
    const day = r.eintraege.find((e) => e.notiz.id === "day")!;
    expect(dec.score).toBeGreaterThan(day.score);
  });

  it("belohnt Favoriten bei sonst gleicher Notiz", () => {
    const r = berechneMemoryRank(db([
      notiz({ id: "fav", titel: "A", inhalt: "gleich", favorit: true }),
      notiz({ id: "norm", titel: "B", inhalt: "gleich", favorit: false }),
    ]), HEUTE);
    const fav = r.eintraege.find((e) => e.notiz.id === "fav")!;
    const norm = r.eintraege.find((e) => e.notiz.id === "norm")!;
    expect(fav.score).toBeGreaterThan(norm.score);
    expect(fav.gruende).toContain("⭐ Favorit");
  });

  it("bevorzugt frische vor alten Notizen (Frische-Zerfall)", () => {
    const r = berechneMemoryRank(db([
      notiz({ id: "neu", titel: "A", inhalt: "gleich", geaendert: "2026-03-09T00:00:00.000Z" }),
      notiz({ id: "alt", titel: "B", inhalt: "gleich", geaendert: "2024-01-01T00:00:00.000Z" }),
    ]), HEUTE);
    const neu = r.eintraege.find((e) => e.notiz.id === "neu")!;
    const alt = r.eintraege.find((e) => e.notiz.id === "alt")!;
    expect(neu.score).toBeGreaterThan(alt.score);
    expect(neu.gruende).toContain("kürzlich bearbeitet");
  });

  it("baut die Themen-Heatmap aus Tags nach kumuliertem Rang", () => {
    const r = berechneMemoryRank(db([
      notiz({ id: "a", titel: "A", inhalt: "#produkt #idee Text" }),
      notiz({ id: "b", titel: "B", inhalt: "#produkt Text" }),
    ]), HEUTE);
    const produkt = r.heatmap.find((h) => h.tag === "produkt")!;
    const idee = r.heatmap.find((h) => h.tag === "idee")!;
    expect(produkt.anzahl).toBe(2);
    expect(idee.anzahl).toBe(1);
    expect(produkt.gewicht).toBeGreaterThanOrEqual(idee.gewicht);
  });

  it("ist deterministisch (gleiche Eingabe → gleiches Ergebnis)", () => {
    const eingabe = [
      notiz({ id: "a", titel: "Zentrale Idee", inhalt: "Kern." }),
      notiz({ id: "b", titel: "B", inhalt: "[[Zentrale Idee]]" }),
    ];
    const r1 = berechneMemoryRank(db(eingabe), HEUTE);
    const r2 = berechneMemoryRank(db(eingabe), HEUTE);
    expect(r1.eintraege.map((e) => [e.notiz.id, e.score])).toEqual(
      r2.eintraege.map((e) => [e.notiz.id, e.score]));
  });
});
