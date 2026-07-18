import { describe, it, expect } from "vitest";
import { sichererDateiname, notizAlsMarkdown, baueVault, exportiereVault } from "./VaultExport";
import type { WissenNotiz } from "../../../../database/schema";

/* Vault-Export erzeugt einen Obsidian-kompatiblen .md-Vault (+ selbstgebauter
 * Store-ZIP). Tests sichern Dateinamen, EIN Frontmatter (kein Doppel), die
 * Ordner-Zuordnung und dass wirklich ein ZIP herauskommt. */

function notiz(p: Partial<WissenNotiz>): WissenNotiz {
  return {
    id: p.id ?? "n1", titel: p.titel ?? "", inhalt: p.inhalt ?? "",
    ordner: p.ordner ?? "inbox", favorit: p.favorit ?? false, vorlage: p.vorlage ?? false,
    erstellt: "2026-01-01T00:00:00.000Z", geaendert: "2026-01-01T00:00:00.000Z",
  };
}

const A = () => notiz({ id: "a", titel: "Ohmsches Gesetz", ordner: "resources", inhalt: "---\ntyp: research\nstatus: offen\n---\n\n#elektro Body [[Strom]]" });
const B = () => notiz({ id: "b", titel: "Strom", ordner: "inbox", inhalt: "reiner Text" });
const V = () => notiz({ id: "v", titel: "Vorlage: X", ordner: "resources", inhalt: "template", vorlage: true });

describe("sichererDateiname", () => {
  it("entfernt unzulässige Zeichen und hängt .md an", () => {
    expect(sichererDateiname('A/B:C?"')).toBe("A B C.md");
    expect(sichererDateiname("")).toBe("Ohne Titel.md");
  });
});

describe("notizAlsMarkdown", () => {
  it("schreibt EIN zusammengeführtes Frontmatter (kein doppeltes im Body)", () => {
    const md = notizAlsMarkdown(A(), [A(), B()]);
    expect(md).toContain(`red-id: a`);
    expect(md).toContain("typ: research");
    expect((md.match(/typ: research/g) || []).length).toBe(1); // nicht dupliziert
    expect(md).toContain("[[Strom]]");           // Body erhalten
    expect(md).toContain("- elektro");            // Tag im Frontmatter
  });

  it("listet Backlinks im Frontmatter", () => {
    const md = notizAlsMarkdown(B(), [A(), B()]);
    expect(md).toContain("backlinks:");
    expect(md).toContain("Ohmsches Gesetz");     // A verweist auf B
  });
});

describe("baueVault", () => {
  it("beginnt mit README und ordnet Notizen den nummerierten Ordnern zu", () => {
    const dateien = baueVault([A(), B(), V()]);
    expect(dateien[0].pfad).toBe("README.md");
    const pfade = dateien.map((d) => d.pfad);
    expect(pfade).toContain("01 Wissen/Ohmsches Gesetz.md"); // resources
    expect(pfade).toContain("00 Inbox/Strom.md");            // inbox
    expect(pfade.some((p) => p.startsWith("08 Vorlagen/"))).toBe(true);
  });
});

describe("exportiereVault", () => {
  it("erzeugt eine echte ZIP-Datei (PK-Signatur)", async () => {
    const { blob, anzahl } = exportiereVault([A(), B()]);
    expect(anzahl).toBeGreaterThanOrEqual(3); // README + 2 Notizen
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect([bytes[0], bytes[1], bytes[2], bytes[3]]).toEqual([0x50, 0x4b, 0x03, 0x04]); // "PK\x03\x04"
  });
});
