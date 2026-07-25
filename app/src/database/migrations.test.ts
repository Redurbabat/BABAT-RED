import { describe, expect, it } from "vitest";
import {
  CURRENT_DB_VERSION,
  FITNESS_V2_MIGRATION_ID,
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
      migrationLog: [{
        id: FITNESS_V2_MIGRATION_ID,
        fromVersion: 1,
        toVersion: 2,
        status: "ok",
      }],
    });
    expect((result.data.redOs as unknown as Record<string, unknown>).fitness).toBeTruthy();
  });

  it("heilt einen partiellen Fitness-v1-Stand additiv und ohne Eingabemutation", () => {
    const legacy = {
      schemaVersion: 1,
      redOs: {
        fitness: {
          version: 1,
          nutritionGoals: [{
            id: "eigen",
            name: "Eigen",
            kcal: 3000,
            proteinG: 180,
            fettG: 100,
            khG: 345,
            aktiv: true,
          }],
          mealEntries: "kaputt",
          customFutureField: { keep: true },
        },
      },
    };
    const vorher = structuredClone(legacy);

    const result = migratePersistedDb(legacy);
    const fitness = (result.data.redOs as unknown as {
      fitness: Record<string, unknown>;
    }).fitness;

    expect(legacy).toEqual(vorher);
    expect(result.toVersion).toBe(2);
    expect(fitness.version).toBe(2);
    expect(fitness.activeNutritionGoalId).toBe("eigen");
    expect(fitness.mealEntries).toEqual([]);
    expect(fitness.customFutureField).toEqual({ keep: true });
  });

  it("führt auch für einen unbrauchbaren Alt-Payload alle Migrationen aus", () => {
    const result = migratePersistedDb("kaputt");

    expect(result).toMatchObject({
      fromVersion: 0,
      toVersion: CURRENT_DB_VERSION,
      changed: true,
    });
    expect(result.data.schemaVersion).toBe(CURRENT_DB_VERSION);
    expect((result.data.redOs as unknown as Record<string, unknown>).fitness).toBeTruthy();
    expect(result.data.migrationLog).toEqual([
      {
        id: FITNESS_V2_MIGRATION_ID,
        fromVersion: 1,
        toVersion: 2,
        status: "ok",
      },
    ]);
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

    const key = preserveMigrationBackup(storage, "old", 0, CURRENT_DB_VERSION);
    preserveMigrationBackup(storage, "new", 0, CURRENT_DB_VERSION);

    expect(key).toBe(migrationBackupKey(0, CURRENT_DB_VERSION));
    expect(values.get(key!)).toBe("old");
  });

  it("überspringt ein zu großes Backup ohne einen IDB-Schutz vorzutäuschen", () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); },
    };

    const key = preserveMigrationBackup(
      storage,
      "x".repeat(1_500_001),
      1,
      CURRENT_DB_VERSION,
    );

    expect(key).toBeNull();
    expect(values.size).toBe(0);
  });
});
