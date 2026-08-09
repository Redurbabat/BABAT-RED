import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createEntityBase } from "../core/entity";
import { RedDatabase } from "../database/RedDatabase";
import { KernelSearchService, searchScore } from "./KernelSearchService";
import { setModuleVisibility } from "../../apps/settings/module/services/ModulFlagService";

const databases: RedDatabase[] = [];
beforeEach(() => localStorage.clear());
afterEach(async () => {
  for (const database of databases.splice(0)) {
    database.close();
    await database.delete();
  }
});

describe("searchScore", () => {
  it("priorisiert exakte und beginnende Treffer", () => {
    expect(searchScore("Basel", "Basel")).toBeGreaterThan(searchScore("Basel", "Basel Projekt"));
    expect(searchScore("Basel", "Reise nach Basel")).toBeGreaterThan(0);
  });
  it("ignoriert zu kurze und fremde Suchbegriffe", () => {
    expect(searchScore("b", "Basel")).toBe(0);
    expect(searchScore("Zürich", "Basel")).toBe(0);
  });
});

describe("KernelSearchService", () => {
  it("durchsucht lokale Kontakte, Notizinhalte und Fitness gruppiert", async () => {
    const database = new RedDatabase(`search-test-${crypto.randomUUID()}`);
    databases.push(database);
    const now = "2026-08-09T12:00:00.000Z";
    await database.contacts.add({
      ...createEntityBase("contact-1", now),
      displayName: "Basel Kontakt",
      email: "basel@example.ch",
      privacyClass: "sensitive",
    });
    await database.notes.add({
      ...createEntityBase("note-1", now),
      title: "Reiseplanung",
      folder: "privat",
      pinned: false,
      template: false,
      privacyClass: "normal",
    });
    await database.noteBlocks.add({
      ...createEntityBase("block-1", now),
      noteId: "note-1",
      position: 0,
      kind: "text",
      content: "Termin in Basel",
      privacyClass: "normal",
    });
    await database.workouts.add({
      ...createEntityBase("workout-1", now),
      title: "Basel Lauf",
      startedAt: now,
      privacyClass: "sensitive",
    });

    const results = await new KernelSearchService(database).search("Basel");

    expect(results.map((result) => result.group)).toEqual(["Kontakte", "Notizen", "Fitness"]);
    expect(results.find((result) => result.group === "Notizen")?.id).toBe("note-1");
  });

  it("schliesst private und neverAi Inhalte aus dem globalen Index aus", async () => {
    const database = new RedDatabase(`search-private-${crypto.randomUUID()}`);
    databases.push(database);
    const now = "2026-08-09T12:00:00.000Z";
    await database.notes.add({
      ...createEntityBase("private-note", now),
      title: "Geheimes Basel",
      folder: "privat",
      pinned: false,
      template: false,
      privacyClass: "neverAi",
    });
    expect(await new KernelSearchService(database).search("Basel")).toEqual([]);
  });

  it("liefert Registry-Ziele als lokale Tools-Treffer", async () => {
    const database = new RedDatabase(`search-tools-${crypto.randomUUID()}`);
    databases.push(database);
    const results = await new KernelSearchService(database).search("Finanzen öffnen");
    expect(results.some((result) => result.group === "Tools" && result.route === "/finance")).toBe(true);
  });

  it("findet searchOnly Features per Alias und ignoriert deaktivierte Features", async () => {
    const database = new RedDatabase(`search-registry-${crypto.randomUUID()}`);
    databases.push(database);
    setModuleVisibility("timer", "searchOnly");
    expect((await new KernelSearchService(database).search("Timer")).some((result) => result.legacyTab === "timer")).toBe(true);
    setModuleVisibility("timer", "disabled");
    expect((await new KernelSearchService(database).search("Timer")).some((result) => result.legacyTab === "timer")).toBe(false);
  });
});
