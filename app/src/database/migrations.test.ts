import { describe, expect, it } from "vitest";
import {
  CURRENT_DB_VERSION,
  migratePersistedDb,
  migrationBackupKey,
  preserveMigrationBackup,
} from "./migrations";

describe("database migrations", () => {
  it("upgrades legacy data without removing known or unknown fields", () => {
    const legacy = { profil: { name: "RED" }, customLegacyField: { keep: true } };
    const result = migratePersistedDb(legacy);

    expect(result).toMatchObject({ fromVersion: 0, toVersion: CURRENT_DB_VERSION, changed: true });
    expect(result.data).toMatchObject({
      schemaVersion: CURRENT_DB_VERSION,
      profil: { name: "RED" },
      customLegacyField: { keep: true },
    });
  });

  it("is idempotent for the current database version", () => {
    const current = { schemaVersion: CURRENT_DB_VERSION, todos: [{ id: "1", text: "Behalten" }] };
    const result = migratePersistedDb(current);

    expect(result.changed).toBe(false);
    expect(result.data).toBe(current);
  });

  it("never downgrades data from a newer RED version", () => {
    const future = { schemaVersion: CURRENT_DB_VERSION + 3, futureField: "safe" };
    const result = migratePersistedDb(future);

    expect(result.changed).toBe(false);
    expect(result.toVersion).toBe(CURRENT_DB_VERSION + 3);
    expect(result.data).toBe(future);
  });

  it("writes one append-only backup and never overwrites it", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); },
    };

    const key = preserveMigrationBackup(storage, "old", 0, 1);
    preserveMigrationBackup(storage, "new", 0, 1);

    expect(key).toBe(migrationBackupKey(0, 1));
    expect(values.get(key!)).toBe("old");
  });
});
