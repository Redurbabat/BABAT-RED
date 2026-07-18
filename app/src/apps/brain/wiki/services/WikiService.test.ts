import { describe, it, expect } from "vitest";
import { baueWiki } from "./WikiService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Personal Wikipedia baut aus Tags (≥ minAnzahl Notizen) und stark verlinkten
 * Titeln „Artikel" mit Definition (erster Satz der ältesten Notiz). */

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

const BASIS = () => [
  notiz({ id: "n1", titel: "Elektrotechnik Grundlagen", erstellt: "2026-01-01T00:00:00.000Z", inhalt: "#elektro Strom fliesst durch Leiter. Mehr Text. [[Ohm Gesetz]]" }),
  notiz({ id: "n2", titel: "Sicherungen", erstellt: "2026-02-01T00:00:00.000Z", inhalt: "#elektro Sicherungen schuetzen. [[Ohm Gesetz]]" }),
  notiz({ id: "n3", titel: "Ohm Gesetz", erstellt: "2026-01-05T00:00:00.000Z", inhalt: "Basis der Elektrik." }),
];

describe("baueWiki", () => {
  it("liefert nichts ohne Notizen", () => {
    expect(baueWiki(db([]))).toEqual([]);
  });

  it("baut einen Tag-Artikel mit Definition aus der ältesten Notiz", () => {
    const w = baueWiki(db(BASIS()));
    const elektro = w.find((a) => a.begriff === "elektro")!;
    expect(elektro).toBeTruthy();
    expect(elektro.quelle).toBe("tag");
    expect(elektro.anzahl).toBe(2);
    expect(elektro.definition).toContain("Strom");
  });

  it("baut einen Titel-Artikel aus stark verlinkten Notiz-Titeln", () => {
    const w = baueWiki(db(BASIS()));
    const ohm = w.find((a) => a.begriff === "Ohm Gesetz")!;
    expect(ohm).toBeTruthy();
    expect(ohm.quelle).toBe("titel");
    expect(ohm.backlinks).toBe(2);
  });

  it("respektiert minAnzahl (bei 3 fällt das 2-Notizen-Thema raus)", () => {
    const w = baueWiki(db(BASIS()), 3);
    expect(w.find((a) => a.begriff === "elektro")).toBeUndefined();
  });
});
