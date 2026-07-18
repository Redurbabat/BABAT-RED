import { describe, it, expect } from "vitest";
import { findeVerbindungen, verbinde } from "./ConnectionFinderService";
import { leseRedOs } from "../../wissen/services/WissenService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Connection Finder entdeckt VERSTECKTE Verbindungen (geteilte Tags/Links/
 * Begriffe, noch nicht direkt verlinkt). Diese Tests sichern: bereits Verlinktes
 * wird ausgeschlossen, geteilte Tags wiegen am schwersten, `verbinde` schreibt
 * genau einen [[Link]] additiv zurück. */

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

describe("findeVerbindungen", () => {
  it("liefert nichts bei weniger als 2 Notizen", () => {
    expect(findeVerbindungen(db([]))).toEqual([]);
    expect(findeVerbindungen(db([notiz({ id: "a", titel: "A" })]))).toEqual([]);
  });

  it("findet ein Paar mit geteiltem Tag als versteckte Verbindung", () => {
    const v = findeVerbindungen(db([
      notiz({ id: "a", titel: "Ernährung Plan", inhalt: "#gesundheit Vollkorn." }),
      notiz({ id: "b", titel: "Sport Routine", inhalt: "#gesundheit Laufen." }),
    ]));
    expect(v).toHaveLength(1);
    expect(v[0].gemeinsameTags).toContain("gesundheit");
    expect(v[0].staerke).toBe(100);
    expect(v[0].gruende.join(" ")).toContain("#gesundheit");
  });

  it("schließt bereits direkt verlinkte Notizen aus", () => {
    const v = findeVerbindungen(db([
      notiz({ id: "a", titel: "Ernährung Plan", inhalt: "#gesundheit siehe [[Sport Routine]]" }),
      notiz({ id: "b", titel: "Sport Routine", inhalt: "#gesundheit Laufen." }),
    ]));
    // Trotz geteiltem Tag: schon verlinkt → keine „versteckte" Verbindung.
    expect(v).toEqual([]);
  });

  it("gewichtet geteilte Tags stärker als geteilte Titel-Begriffe", () => {
    const v = findeVerbindungen(db([
      notiz({ id: "a", titel: "Alpha Projekt", inhalt: "#finanzen" }),
      notiz({ id: "b", titel: "Beta Sache", inhalt: "#finanzen" }),        // geteilter Tag (Gewicht 3)
      notiz({ id: "c", titel: "Projekt Zulu", inhalt: "kein tag" }),        // teilt Begriff „projekt" mit a (Gewicht 1)
    ]));
    const tagPaar = v.find((x) => x.gemeinsameTags.includes("finanzen"))!;
    const begriffPaar = v.find((x) => x.gemeinsameBegriffe.includes("projekt"))!;
    expect(tagPaar.roh).toBeGreaterThan(begriffPaar.roh);
  });

  it("respektiert das Limit", () => {
    const notizen = Array.from({ length: 6 }, (_, i) =>
      notiz({ id: `n${i}`, titel: `Notiz ${i}`, inhalt: "#thema" }));
    expect(findeVerbindungen(db(notizen), 3).length).toBeLessThanOrEqual(3);
  });
});

describe("verbinde", () => {
  it("hängt genau einen [[Link]] unter ## Verwandt an (additiv, idempotent)", () => {
    const start = db([notiz({ id: "a", titel: "Ernährung Plan", inhalt: "#gesundheit Vollkorn." })]);
    verbinde("a", "Sport Routine")(start);
    let a = leseRedOs(start).notizen.find((n) => n.id === "a")!;
    expect(a.inhalt).toContain("## Verwandt");
    expect(a.inhalt).toContain("[[Sport Routine]]");
    // Zweiter Aufruf darf den Link nicht verdoppeln.
    verbinde("a", "Sport Routine")(start);
    a = leseRedOs(start).notizen.find((n) => n.id === "a")!;
    expect(a.inhalt.match(/\[\[Sport Routine\]\]/g)?.length).toBe(1);
  });
});
