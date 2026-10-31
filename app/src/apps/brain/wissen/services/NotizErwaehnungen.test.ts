import { beforeEach, describe, expect, it, vi, afterEach } from "vitest";
import { createDefaultDB, createDefaultRedOs, type WissenNotiz } from "../../../../database/schema";
import { leseNotizVersionen } from "../../versionen/services/NotizVersionenService";
import { unverlinkteErwaehnungen, verlinkeErwaehnung } from "./NotizErwaehnungen";
import { neueNotiz, setzeFrontmatterFeld } from "./WissenService";
import * as store from "../../../../database/store";

function notiz(id: string, inhalt: string, titel = id): WissenNotiz {
  return { id, titel, inhalt, ordner: "inbox", favorit: false, vorlage: false, erstellt: "2026-01-01", geaendert: "2026-01-01" };
}
beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

describe("PR #386: unverlinkte Erwähnungen", () => {
  it("findet ganze Unicode-Wörter und behandelt Regex-Zeichen wörtlich", () => {
    const quelle = notiz("Quelle", "Über C++ und Öl wird geschrieben.");
    expect(unverlinkteErwaehnungen([quelle], "C++")).toEqual([quelle]);
    expect(unverlinkteErwaehnungen([notiz("a", "Klimawandelforschung")], "Klimawandel")).toEqual([]);
    expect(unverlinkteErwaehnungen([notiz("a", "VorÖlHaus")], "ÖlH")).toEqual([]);
    expect(unverlinkteErwaehnungen([quelle], "Öl")).toEqual([]);
  });
  it("ignoriert eigene Titel, Vorlagen, Archiv und bereits vorhandene Verweise", () => {
    const liste = [notiz("Klimawandel", "Klimawandel"), { ...notiz("v", "Klimawandel"), vorlage: true },
      { ...notiz("a", "Klimawandel"), ordner: "archive" as const }, notiz("l", "[[Klimawandel#Theorie|Klima]] Klimawandel")];
    expect(unverlinkteErwaehnungen(liste, "Klimawandel")).toEqual([]);
  });
  it("fasst weder Code noch Frontmatter, Markdown-Links oder HTML an", () => {
    const inhalt = "---\nthema: Klimawandel\n---\n`Klimawandel`\n```txt\nKlimawandel\n```\n[Klimawandel](https://example.test) <Klimawandel>";
    expect(unverlinkteErwaehnungen([notiz("q", inhalt)], "Klimawandel")).toEqual([]);
    expect(unverlinkteErwaehnungen([notiz("q", "```\nKlimawandel")], "Klimawandel")).toEqual([]);
  });
  it("verlinkt nur die erste echte Erwähnung, sichert die Version und ist idempotent", () => {
    const db = createDefaultDB();
    const alt = "`Klimawandel` und klimawandel, danach Klimawandel.";
    db.redOs = { ...createDefaultRedOs(), notizen: [notiz("q", alt)] };
    const mutator = verlinkeErwaehnung("q", "Klimawandel");
    mutator(db);
    expect(db.redOs.notizen[0].inhalt).toBe("`Klimawandel` und [[Klimawandel|klimawandel]], danach Klimawandel.");
    expect(leseNotizVersionen("q")[0].inhalt).toBe(alt);
    const nachher = JSON.stringify(db);
    mutator(db);
    expect(JSON.stringify(db)).toBe(nachher);
  });
  it("leere oder ungültige Ziele und verschwundene Notizen ändern keine Daten", () => {
    const db = createDefaultDB();
    const vorher = JSON.stringify(db);
    for (const titel of ["", "ab", "[[abc]]", "abc\nxyz"]) verlinkeErwaehnung("weg", titel)(db);
    expect(JSON.stringify(db)).toBe(vorher);
  });
});

describe("PR #386: sichere Notizerstellung und Frontmatter", () => {
  it("behandelt Frontmatter-Schlüssel mit Regex-Zeichen wörtlich", () => {
    const ergebnis = setzeFrontmatterFeld("---\naXb: bleibt\na.b: alt\n---\nText", "a.b", "neu");
    expect(ergebnis).toContain("aXb: bleibt");
    expect(ergebnis).toContain("a.b: neu");
  });
  it("löst ID-Kollision ohne Datensatzverlust oder Endlosschleife und verhindert Replay", () => {
    vi.spyOn(store, "uid").mockReturnValue("gleich");
    const db = createDefaultDB();
    const alt = notiz("gleich", "unberührt");
    db.redOs = { ...createDefaultRedOs(), notizen: [alt] };
    const { notiz: neu, mutator } = neueNotiz("Neu");
    mutator(db);
    expect(neu.id).toBe("gleich-1");
    expect(db.redOs.notizen).toHaveLength(2);
    expect(db.redOs.notizen[1]).toBe(alt);
    mutator(db);
    expect(db.redOs.notizen).toHaveLength(2);
  });
});
