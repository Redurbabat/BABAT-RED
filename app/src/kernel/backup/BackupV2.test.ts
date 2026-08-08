import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { createEntityBase } from "../core/entity";
import { RedDatabase } from "../database/RedDatabase";
import { createBackupV2, inspectBackupV2, restoreBackupV2 } from "./BackupV2";

const databases: RedDatabase[] = [];
afterEach(async () => { for (const database of databases.splice(0)) { database.close(); await database.delete(); } });

describe("Backup V2", () => {
  it("erstellt eine Vorschau und stellt atomar nach Bestätigung wieder her", async () => {
    const database = new RedDatabase(`backup-test-${crypto.randomUUID()}`); databases.push(database);
    await database.tasks.add({ ...createEntityBase(), title: "Backup-Test", status: "open", priority: "high", source: "system", privacyClass: "normal" });
    const bytes = await createBackupV2(database, "test");
    expect((await inspectBackupV2(bytes)).counts.tasks).toBe(1);
    await database.tasks.clear();
    await restoreBackupV2(bytes, true, database);
    expect((await database.tasks.toArray())[0]?.title).toBe("Backup-Test");
  });

  it("verweigert Restore ohne ausdrückliche Bestätigung", async () => {
    const database = new RedDatabase(`backup-confirm-${crypto.randomUUID()}`); databases.push(database);
    const bytes = await createBackupV2(database, "test");
    await expect(restoreBackupV2(bytes, false, database)).rejects.toThrow(/Bestätigung/);
  });
});
