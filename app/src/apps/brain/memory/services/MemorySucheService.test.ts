import { describe, it, expect } from "vitest";
import { sucheAlles } from "./MemorySucheService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz, TagebuchEintrag, PasswortEintrag } from "../../../../database/schema";

/* RED Memory durchsucht ALLE Bereiche — aber Tresor & Tagebuch NIE (Privat-
 * Leak-Wächter). Dieser Test verankert die Datenschutz-Zusage dauerhaft im
 * Code, plus AND-Suche, Typ-Filter und BM25-Ranking. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: false, vorlage: p.vorlage ?? false,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-01T00:00:00.000Z",
  };
}

function db(notizen: WissenNotiz[]): DB {
  const d = createDefaultDB();
  d.redOs = { ...createDefaultRedOs(), notizen };
  return d;
}

const GEHEIM = "geheimzauberwort";

describe("sucheAlles — Privat-Leak-Wächter", () => {
  it("findet das Geheimwort NIE, wenn es nur im Tagebuch oder Tresor steht", () => {
    const d = db([notiz({ id: "n", titel: "Harmlose Notiz", inhalt: "nichts Besonderes" })]);
    const tagebuch: TagebuchEintrag[] = [{ id: "t1", date: "2026-01-01", mood: "😀", text: `Heute dachte ich an ${GEHEIM}.`, dank: GEHEIM }];
    const passwort: PasswortEintrag[] = [{ id: "p1", srv: GEHEIM, usr: GEHEIM, note: GEHEIM, secret: { v: 1, iv: "x", data: "y" } }];
    d.tagebuch = tagebuch;
    d.passwoerter = passwort;

    const r = sucheAlles(d, GEHEIM);
    expect(r.treffer).toEqual([]);                 // nichts aus Tresor/Tagebuch
    expect(r.gesamtDurchsucht).toBe(1);            // nur die eine Notiz wird durchsucht
  });

  it("findet dasselbe Wort sehr wohl, wenn es in einer normalen Notiz steht", () => {
    const d = db([notiz({ id: "n", titel: "Öffentlich", inhalt: `Hier steht ${GEHEIM} ganz offen.` })]);
    const r = sucheAlles(d, GEHEIM);
    expect(r.treffer.map((t) => t.titel)).toContain("Öffentlich");
  });
});

describe("sucheAlles — Suchverhalten", () => {
  it("verlangt, dass JEDES Suchwort vorkommt (AND-Semantik)", () => {
    const r = sucheAlles(db([
      notiz({ id: "a", titel: "Alpha Beta", inhalt: "beide Wörter" }),
      notiz({ id: "b", titel: "Nur Alpha", inhalt: "eins" }),
    ]), "alpha beta");
    expect(r.treffer).toHaveLength(1);
    expect(r.treffer[0].titel).toBe("Alpha Beta");
  });

  it("zählt Treffer je Typ (für Filter-Chips) unabhängig vom aktiven Typ-Filter", () => {
    const d = db([notiz({ id: "n", titel: "Projekt Notiz", inhalt: "projekt inhalt" })]);
    d.ziele = [{ id: "z", txt: "Projekt Ziel", kat: "x", frist: null, pct: 0, milestones: [], done: false, date: "2026-01-01" }];
    const r = sucheAlles(d, "projekt", "notiz");
    expect(r.treffer.every((t) => t.typ === "notiz")).toBe(true);
    expect(r.zahlen.notiz).toBe(1);
    expect(r.zahlen.ziel).toBe(1); // Chip-Zahl bleibt trotz Notiz-Filter sichtbar
  });

  it("sortiert relevantere Treffer nach vorn (BM25)", () => {
    const r = sucheAlles(db([
      notiz({ id: "schwach", titel: "Rand", inhalt: "einmal apfel am rand" }),
      notiz({ id: "stark", titel: "Apfel Apfel", inhalt: "apfel apfel apfel überall apfel" }),
    ]), "apfel");
    expect(r.treffer[0].titel).toBe("Apfel Apfel");
  });

  it("findet RED-Kino-Filme (Titel/Regie) aus dem localStorage-Store", () => {
    localStorage.setItem("redOs.kino", JSON.stringify([
      { id: "k1", titel: "Interstellar", jahr: 2014, typ: "film", genre: "Sci-Fi", regie: "Christopher Nolan", bewertung: 9, status: "gesehen", notiz: "", gesehenAm: "" },
    ]));
    try {
      const r = sucheAlles(db([]), "nolan");
      expect(r.treffer.some((t) => t.typ === "film" && t.titel === "Interstellar")).toBe(true);
      expect(r.zahlen.film).toBe(1);
    } finally {
      localStorage.removeItem("redOs.kino");
    }
  });
});

describe("sucheAlles — Fitness-Rezepte (Phase 9b)", () => {
  it("findet Fitness-Rezepte über Name/Kategorie/Zutaten, zielTab fitness", () => {
    const d = db([]);
    d.redOs!.fitness = {
      ...(d.redOs!.fitness ?? {}),
      recipes: [{
        id: "rezept_smv_oats", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
        sourceType: "import-pdf", name: "Mixed Berry Cheesecake Protein Oats", kategorie: "Frühstück",
        zubereitung: "…", portionen: 1, proteinG: 42, khG: 52, fettG: 14, kcal: 510,
        zutatenText: "Haferflocken Beeren Quark Whey",
      }],
    } as never;
    const erg = sucheAlles(d, "cheesecake");
    const r = erg.treffer.find((t) => t.typ === "fitness");
    expect(r?.titel).toContain("Cheesecake");
    expect(r?.zielTab).toBe("fitness");
    expect(erg.zahlen.fitness).toBe(1); // Filter-Chip-Zählung
    expect(sucheAlles(d, "haferflocken").treffer.some((t) => t.typ === "fitness")).toBe(true); // Zutaten
    expect(sucheAlles(d, "frühstück").treffer.some((t) => t.typ === "fitness")).toBe(true); // Kategorie
  });
});
