import { describe, it, expect } from "vitest";
import { baueUniversum, verwandteAusAnderenBereichen } from "./UniversumGraph";
import { createDefaultDB, createDefaultRedOs } from "../../../database/schema";
import type { DB, WissenNotiz, Ziel, Gewohnheit } from "../../../database/schema";
import type { UniKante as Kante } from "./UniversumGraph";

/* baueUniversum ist die zentrale Pipeline, die die ganze DB in das Wissens-
 * Netz übersetzt (GraphInsights baut darauf auf). War ungetestet. Diese Tests
 * sichern Zentrum/Hubs, Datenknoten, Tag-Knoten und die Cross-Space-Kanten. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: false,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-01T00:00:00.000Z",
  };
}
function ziel(id: string, txt: string): Ziel {
  return { id, txt, kat: "allgemein", frist: null, pct: 0, milestones: [], done: false, date: "2026-01-01" };
}
function gew(name: string): Gewohnheit {
  return { id: "g" + name, name, ico: "✅", checks: [] };
}
function db(): DB {
  const d = createDefaultDB();
  d.redOs = createDefaultRedOs();
  return d;
}

const hatKante = (kanten: Kante[], a: string, b: string, art?: Kante["art"]) =>
  kanten.some((e) => ((e.von === a && e.zu === b) || (e.von === b && e.zu === a)) && (!art || e.art === art));

describe("baueUniversum", () => {
  it("hat immer Zentrum + Space-Hubs und verbindet sie strukturell", () => {
    const { knoten, kanten } = baueUniversum(db());
    const ids = new Set(knoten.map((k) => k.id));
    expect(ids.has("zentrum")).toBe(true);
    expect(ids.has("hub:brain")).toBe(true);
    expect(ids.has("hub:projekte")).toBe(true);
    expect(hatKante(kanten, "zentrum", "hub:brain", "struktur")).toBe(true);
  });

  it("übersetzt Notizen, Ziele, Tags und Gewohnheiten in Knoten + Kanten", () => {
    const d = db();
    d.redOs!.notizen = [notiz({ id: "a", titel: "Fitness Plan", inhalt: "#fitness siehe [[Fitness aufbauen]]" })];
    d.ziele = [ziel("z1", "Fitness aufbauen")];
    d.gewohnheiten = [gew("Sport")];
    const { knoten, kanten } = baueUniversum(d);
    const byId = new Map(knoten.map((k) => [k.id, k]));

    expect(byId.get("a")?.typ).toBe("notiz");
    expect(byId.get("ziel:z1")?.typ).toBe("ziel");
    expect(byId.get("tag:fitness")?.typ).toBe("tag");
    expect(byId.get("gewohnheit:gSport")?.typ).toBe("gewohnheit");

    expect(hatKante(kanten, "hub:brain", "a", "struktur")).toBe(true);
    expect(hatKante(kanten, "a", "tag:fitness", "tag")).toBe(true);
    // Cross-Space: Tag #fitness trifft den Ziel-Titel „Fitness aufbauen"
    expect(hatKante(kanten, "tag:fitness", "ziel:z1", "tag")).toBe(true);
    // keine Selbstkanten
    expect(kanten.every((e) => e.von !== e.zu)).toBe(true);
  });
});

describe("verwandteAusAnderenBereichen", () => {
  it("findet über gemeinsame Tags Einträge aus anderen Bereichen", () => {
    const d = db();
    d.redOs!.notizen = [notiz({ id: "a", titel: "Fitness Plan", inhalt: "#fitness Text" })];
    d.ziele = [ziel("z1", "Fitness aufbauen")];
    const v = verwandteAusAnderenBereichen(d, "a");
    const ziele = v.filter((x) => x.knoten.typ === "ziel");
    expect(ziele.length).toBeGreaterThanOrEqual(1);
    expect(ziele[0].ueber).toContain("fitness");
  });

  it("liefert nichts für eine unbekannte Notiz-ID", () => {
    expect(verwandteAusAnderenBereichen(db(), "gibtsnicht")).toEqual([]);
  });
});
