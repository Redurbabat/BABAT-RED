import { describe, it, expect } from "vitest";
import { mocKandidaten, baueMoc } from "./WissenExportService";
import type { WissenNotiz } from "../../../../database/schema";

/* Auto-MOC: aus einem Tag mit genug Notizen wird eine Map-of-Content mit
 * [[Wikilinks]]. Tests sichern Kandidaten-Auswahl und MOC-Bau. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: false, vorlage: p.vorlage ?? false,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-01T00:00:00.000Z",
  };
}

const BASIS = () => [
  notiz({ id: "n1", titel: "Eins", inhalt: "#projekt a" }),
  notiz({ id: "n2", titel: "Zwei", inhalt: "#projekt b" }),
  notiz({ id: "n3", titel: "Drei", inhalt: "#projekt c" }),
  notiz({ id: "n4", titel: "Vier", inhalt: "#hobby d" }),
];

describe("mocKandidaten", () => {
  it("schlägt nur Tags mit ≥3 Notizen ohne bestehende MOC vor", () => {
    const k = mocKandidaten(BASIS());
    expect(k.map((x) => x.tag)).toContain("projekt");
    expect(k.map((x) => x.tag)).not.toContain("hobby"); // nur 1 Notiz
  });

  it("schließt Tags mit bereits vorhandener MOC-Notiz aus", () => {
    const mit = [...BASIS(), notiz({ id: "moc", titel: "MOC projekt", inhalt: "vorhanden" })];
    expect(mocKandidaten(mit).map((x) => x.tag)).not.toContain("projekt");
  });
});

describe("baueMoc", () => {
  it("erzeugt eine MOC-Notiz mit [[Wikilinks]] auf die getaggten Notizen", () => {
    const { notiz: moc } = baueMoc(BASIS(), "projekt");
    expect(moc.titel).toBe("MOC projekt");
    expect(moc.ordner).toBe("resources");
    expect(moc.inhalt).toContain("[[Eins]]");
    expect(moc.inhalt).toContain("[[Zwei]]");
    expect(moc.inhalt).not.toContain("[[Vier]]"); // #hobby, nicht #projekt
  });
});
