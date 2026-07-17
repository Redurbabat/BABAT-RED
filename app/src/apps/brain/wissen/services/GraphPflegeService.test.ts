import { describe, it, expect, beforeEach } from "vitest";
import {
  ungelinkteErwaehnungen, meistverlinkt, baueVorschlaege, vorschlagAnnehmen, lehneVorschlagAb, dashboardZahlen,
} from "./GraphPflegeService";
import { leseRedOs } from "./WissenService";
import { createDefaultDB, createDefaultRedOs } from "../../../../database/schema";
import type { DB, WissenNotiz } from "../../../../database/schema";

/* Graph-Pflege = Wartungs-Agent mit harten Grenzen: vorschlagen statt
 * umschreiben, Abgelehntes kommt nie wieder. Tests sichern Abfragen +
 * Vorschlags-Kreislauf (annehmen/ablehnen). */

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

beforeEach(() => localStorage.removeItem("redOs.pflegeAbgelehnt"));

const MENTION = () => db([
  notiz({ id: "a", titel: "Klimawandel", inhalt: "Fakten dazu." }),
  notiz({ id: "b", titel: "Bericht", inhalt: "Der Klimawandel ist real." }),
]);

describe("Graph-Abfragen", () => {
  it("findet ungelinkte Erwähnungen anderer Notiz-Titel", () => {
    const e = ungelinkteErwaehnungen(MENTION());
    expect(e.some((x) => x.notizId === "b" && x.ziel === "Klimawandel")).toBe(true);
  });

  it("rankt meistverlinkte Notizen (zentrale Knoten)", () => {
    const m = meistverlinkt(db([
      notiz({ id: "hub", titel: "Ziel" }),
      notiz({ id: "b", titel: "B", inhalt: "[[Ziel]]" }),
      notiz({ id: "c", titel: "C", inhalt: "[[Ziel]]" }),
    ]));
    expect(m[0].notiz.titel).toBe("Ziel");
    expect(m[0].grad).toBe(2);
  });

  it("liefert Dashboard-Zahlen", () => {
    const z = dashboardZahlen(MENTION());
    expect(z.ungelinkt).toBeGreaterThanOrEqual(1);
    expect(typeof z.waisen).toBe("number");
  });
});

describe("Vorschlags-Kreislauf", () => {
  it("schlägt einen Link vor, den man annehmen kann (schreibt [[Link]])", () => {
    const d = MENTION();
    const v = baueVorschlaege(d).find((x) => x.art === "link")!;
    expect(v).toBeTruthy();
    expect(v.art === "link" && v.ziel).toBe("Klimawandel");
    const { mutator } = vorschlagAnnehmen(v);
    mutator!(d);
    const b = leseRedOs(d).notizen.find((n) => n.id === "b")!;
    expect(b.inhalt).toContain("[[Klimawandel]]");
  });

  it("schlägt Abgelehntes nie wieder vor", () => {
    const d = MENTION();
    const v = baueVorschlaege(d).find((x) => x.art === "link")!;
    lehneVorschlagAb(v.key);
    const nachher = baueVorschlaege(d);
    expect(nachher.every((x) => x.key !== v.key)).toBe(true);
  });
});
