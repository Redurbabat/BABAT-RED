import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { createDefaultDB } from "../../../database/schema";
import { RedDatabase } from "../RedDatabase";
import { migrateLegacyDatabase } from "./legacyMigration";

const databases: RedDatabase[] = [];
afterEach(async () => { for (const database of databases.splice(0)) { database.close(); await database.delete(); } });

describe("legacy migration integration", () => {
  it("sichert, kopiert, verifiziert und bleibt idempotent", async () => {
    const database = new RedDatabase(`migration-test-${crypto.randomUUID()}`); databases.push(database);
    const legacy = createDefaultDB();
    legacy.todos.push({ id: "t-1", text: "Sicher migrieren", done: false, prio: "hoch" });
    const payload = JSON.stringify(legacy);
    const first = await migrateLegacyDatabase(database, legacy, payload, "2026-08-09T08:00:00.000Z");
    const second = await migrateLegacyDatabase(database, legacy, payload, "2026-08-09T09:00:00.000Z");
    expect(first.status).toBe("completed");
    expect(second).toEqual(first);
    expect(await database.tasks.count()).toBe(1);
    expect(await database.legacyBackups.count()).toBe(1);
    expect((await database.meta.get("legacyStorageRetained"))?.value).toBe(true);
  });
});
