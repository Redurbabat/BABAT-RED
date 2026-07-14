import { describe, expect, it } from "vitest";
import { createDefaultDB, createDefaultRedOs, type WissenNotiz } from "../../../../database/schema";
import { notizAlsMarkdown } from "./VaultExport";
import { synchronisiereAusVault } from "./VaultImport";

const baseNote: WissenNotiz = {
  id: "note-1",
  titel: "Alpha",
  inhalt: "# Alpha\n\nAlt\n",
  ordner: "inbox",
  favorit: false,
  vorlage: false,
  erstellt: "2026-01-01T00:00:00.000Z",
  geaendert: "2026-01-01T00:00:00.000Z",
};

describe("Obsidian Brain Sync", () => {
  it("exportiert RED-Dateien mit stabiler ID und Verwaltungsmarker", () => {
    const markdown = notizAlsMarkdown(baseNote, [baseNote]);
    expect(markdown).toContain("red-id: note-1");
    expect(markdown).toContain("red-managed: true");
  });

  it("aktualisiert eine eindeutig über red-id verbundene Notiz", () => {
    const result = synchronisiereAusVault([{
      name: "00 Inbox/Alpha.md",
      text: "---\ntitel: Alpha\nred-id: note-1\nred-managed: true\n---\n\n# Alpha\n\nNeu aus Obsidian\n",
    }], [baseNote]);
    expect(result.aktualisiert).toBe(1);
    expect(result.konflikte).toBe(0);

    const db = createDefaultDB();
    db.redOs = createDefaultRedOs();
    db.redOs.notizen = [baseNote];
    result.mutator(db);
    expect(db.redOs!.notizen[0].inhalt).toContain("Neu aus Obsidian");
    expect(db.redOs!.notizen[0].inhalt).toContain("obsidian-path:");
  });

  it("überschreibt keine nur namensgleiche, unverbundene Notiz", () => {
    const result = synchronisiereAusVault([{
      name: "Privat/Alpha.md",
      text: "# Alpha\n\nFremder Inhalt\n",
    }], [baseNote]);
    expect(result.aktualisiert).toBe(0);
    expect(result.konflikte).toBe(1);
  });

  it("importiert eine neue Obsidian-Datei genau einmal", () => {
    const files = [{ name: "Wissen/Beta.md", text: "# Beta\n\nNeue Notiz\n" }];
    const result = synchronisiereAusVault(files, [baseNote]);
    expect(result.neu).toBe(1);
    expect(result.eintraege[0].inhalt).toContain("obsidian-path:");
  });
});
