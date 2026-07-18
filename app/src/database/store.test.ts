import { beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultDB } from "./schema";
import { migrationBackupKey } from "./migrations";

describe("database store loading", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  it("loads a legacy payload, heals required lists and preserves a backup", async () => {
    const legacy = createDefaultDB();
    delete legacy.schemaVersion;
    legacy.profil.name = "Bestehendes Profil";
    legacy.faecher = [{
      id: "fach-1",
      name: "Elektro",
      color: "#c9a76a",
      semesterId: "semester-1",
      summary: "",
      wunschnote: "6",
      zeugnisziel: "6",
      zeugnisAnzahl: 0,
    }] as unknown as typeof legacy.faecher;
    const raw = JSON.stringify(legacy);

    const { readStoredDb } = await import("./store");
    const loaded = readStoredDb(raw);

    expect(loaded.schemaVersion).toBe(1);
    expect(loaded.profil.name).toBe("Bestehendes Profil");
    expect(loaded.faecher[0].noten).toEqual([]);
    expect(localStorage.getItem(migrationBackupKey(0, 1))).toBe(raw);
  });
});
