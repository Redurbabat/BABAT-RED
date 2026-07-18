import { describe, expect, it } from "vitest";
import { befundAlsText, teamBefund } from "./TeamAnalyse";
import { AGENTS } from "../data/agents";
import { dbStore } from "../../../../database/store";

describe("teamBefund", () => {
  const db = dbStore.getSnapshot();
  const befund = teamBefund(db);

  it("liefert für jeden Registry-Agenten einen Befund", () => {
    // Ein neuer Agent ohne Befund würde im Council kommentarlos leer erscheinen.
    for (const a of AGENTS) {
      expect(befund[a.id], `Befund fehlt für Agent "${a.id}"`).toBeDefined();
    }
  });

  it("liefert keine Befunde für Agenten, die es nicht (mehr) gibt", () => {
    const registryIds = new Set(AGENTS.map((a) => a.id));
    for (const id of Object.keys(befund)) {
      expect(registryIds.has(id), `Befund-id "${id}" existiert nicht in AGENTS`).toBe(true);
    }
  });

  it("hat auf einer leeren Standard-DB keine dringlichen Fehlalarme außer Backup", () => {
    for (const [id, b] of Object.entries(befund)) {
      if (id === "vault") continue; // Backup-Empfehlung auf frischer DB ist gewollt dringlich
      expect(b.dringlich, `"${id}" sollte auf leerer DB nicht dringlich sein`).toBe(false);
    }
  });
});

describe("befundAlsText", () => {
  it("markiert dringliche Befunde mit (WICHTIG) und nutzt Anzeigenamen", () => {
    const db = dbStore.getSnapshot();
    const text = befundAlsText(db, { vault: "VAULT" });
    expect(text).toContain("VAULT:");
    expect(text).toMatch(/VAULT:.*\(WICHTIG\)/);
  });
});
