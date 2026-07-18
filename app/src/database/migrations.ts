import type { DB } from "./schema";

export const CURRENT_DB_VERSION = 1;
export const MIGRATION_BACKUP_PREFIX = "babatred.migration-backup";

type PersistedDb = Partial<DB> & Record<string, unknown>;

export interface MigrationResult {
  data: PersistedDb;
  fromVersion: number;
  toVersion: number;
  changed: boolean;
}

function readVersion(data: PersistedDb): number {
  const value = data.schemaVersion;
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function migrateToV1(data: PersistedDb): PersistedDb {
  return { ...data, schemaVersion: 1 };
}

const MIGRATIONS: Record<number, (data: PersistedDb) => PersistedDb> = {
  1: migrateToV1,
};

/**
 * Applies every known migration without removing unknown legacy fields.
 * A database from a newer RED version is kept intact and never downgraded.
 */
export function migratePersistedDb(value: unknown): MigrationResult {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { data: {}, fromVersion: 0, toVersion: CURRENT_DB_VERSION, changed: true };
  }

  const original = value as PersistedDb;
  const fromVersion = readVersion(original);
  if (fromVersion > CURRENT_DB_VERSION) {
    return { data: original, fromVersion, toVersion: fromVersion, changed: false };
  }

  let data = original;
  for (let version = fromVersion + 1; version <= CURRENT_DB_VERSION; version += 1) {
    data = MIGRATIONS[version]?.(data) ?? { ...data, schemaVersion: version };
  }

  return {
    data,
    fromVersion,
    toVersion: readVersion(data),
    changed: fromVersion !== readVersion(data),
  };
}

export function migrationBackupKey(fromVersion: number, toVersion: number): string {
  return `${MIGRATION_BACKUP_PREFIX}.v${fromVersion}-to-v${toVersion}`;
}

/** Saves the pre-migration payload once. Existing backups are never overwritten. */
export function preserveMigrationBackup(
  storage: Pick<Storage, "getItem" | "setItem">,
  raw: string,
  fromVersion: number,
  toVersion: number,
): string | null {
  if (fromVersion >= toVersion) return null;
  const key = migrationBackupKey(fromVersion, toVersion);
  if (storage.getItem(key) === null) storage.setItem(key, raw);
  return key;
}
