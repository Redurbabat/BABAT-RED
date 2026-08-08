import type { Table } from "dexie";
import type { DB } from "../../../database/schema";
import { MigrationError } from "../../errors/KernelError";
import { kernelEventBus } from "../../events/eventBus";
import { announceKernelTablesChanged } from "../changeChannel";
import type { RedDatabase } from "../RedDatabase";
import type { AuditEntryRecord, LegacyBackupRecord, MigrationRecord } from "../models/platform";
import { LEGACY_MAPPED_TABLES, mapLegacyDb, mappedCounts, type LegacyMappedData } from "./mapLegacyDb";

export const LEGACY_KERNEL_MIGRATION_ID = "legacy-localstorage-v4-to-kernel-v1";
export const LEGACY_SOURCE_VERSION = 4;
export const KERNEL_TARGET_VERSION = 1;

type IdRecord = { id: string };
type KeyRecord = { key: string };

async function sha256(value: string): Promise<string> {
  if (typeof crypto === "undefined" || !crypto.subtle) {
    throw new MigrationError("SHA-256 ist nicht verfügbar; ohne geprüfte Sicherung wird nicht migriert.");
  }
  const bytes = new TextEncoder().encode(value);
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function assertUniqueIds(table: string, records: IdRecord[]): void {
  const ids = records.map((record) => record.id);
  if (new Set(ids).size !== ids.length) {
    throw new MigrationError(`Migration abgebrochen: ${table} enthält doppelte stabile IDs.`);
  }
}

async function verifyIdRecords(
  tableName: string,
  table: Table<IdRecord, string>,
  records: IdRecord[],
): Promise<number> {
  assertUniqueIds(tableName, records);
  const found = await table.bulkGet(records.map((record) => record.id));
  const missing = records.filter((record, index) => found[index]?.id !== record.id);
  if (missing.length > 0) {
    throw new MigrationError(`Migration unvollständig: ${missing.length} Datensätze fehlen in ${tableName}.`);
  }
  return found.length;
}

async function putMappedData(db: RedDatabase, data: LegacyMappedData): Promise<void> {
  await db.transaction("rw", [
    db.settings,
    db.tasks,
    db.calendarEvents,
    db.projects,
    db.contacts,
    db.reminders,
    db.notes,
    db.noteBlocks,
    db.documents,
    db.fileMetadata,
    db.healthMetrics,
    db.workouts,
    db.workoutExercises,
    db.workoutSets,
    db.financeAccounts,
    db.transactions,
    db.budgets,
    db.learningCards,
    db.learningSessions,
    db.aiThreads,
    db.aiMessages,
    db.automationRules,
    db.entities,
    db.vaultEntries,
    db.journalEntries,
    db.intimaRecords,
  ], async () => {
    await db.settings.bulkPut(data.settings);
    await db.tasks.bulkPut(data.tasks);
    await db.calendarEvents.bulkPut(data.calendarEvents);
    await db.projects.bulkPut(data.projects);
    await db.contacts.bulkPut(data.contacts);
    await db.reminders.bulkPut(data.reminders);
    await db.notes.bulkPut(data.notes);
    await db.noteBlocks.bulkPut(data.noteBlocks);
    await db.documents.bulkPut(data.documents);
    await db.fileMetadata.bulkPut(data.fileMetadata);
    await db.healthMetrics.bulkPut(data.healthMetrics);
    await db.workouts.bulkPut(data.workouts);
    await db.workoutExercises.bulkPut(data.workoutExercises);
    await db.workoutSets.bulkPut(data.workoutSets);
    await db.financeAccounts.bulkPut(data.financeAccounts);
    await db.transactions.bulkPut(data.transactions);
    await db.budgets.bulkPut(data.budgets);
    await db.learningCards.bulkPut(data.learningCards);
    await db.learningSessions.bulkPut(data.learningSessions);
    await db.aiThreads.bulkPut(data.aiThreads);
    await db.aiMessages.bulkPut(data.aiMessages);
    await db.automationRules.bulkPut(data.automationRules);
    await db.entities.bulkPut(data.entities);
    await db.vaultEntries.bulkPut(data.vaultEntries);
    await db.journalEntries.bulkPut(data.journalEntries);
    await db.intimaRecords.bulkPut(data.intimaRecords);
  });
}

async function verifyMappedData(db: RedDatabase, data: LegacyMappedData): Promise<Record<string, number>> {
  const result: Record<string, number> = {};
  for (const tableName of LEGACY_MAPPED_TABLES) {
    const records = data[tableName];
    if (tableName === "settings") {
      const settings = records as KeyRecord[];
      const found = await db.settings.bulkGet(settings.map((record) => record.key));
      if (found.some((record, index) => record?.key !== settings[index]?.key)) {
        throw new MigrationError("Migration unvollständig: Einstellungen konnten nicht vollständig zurückgelesen werden.");
      }
      result[tableName] = found.length;
      continue;
    }
    result[tableName] = await verifyIdRecords(
      tableName,
      db.table(tableName) as Table<IdRecord, string>,
      records as IdRecord[],
    );
  }

  const sourceFinanceTotal = data.transactions.reduce((sum, entry) => sum + (entry.legacyAmountMajor ?? 0), 0);
  const storedTransactions = await db.transactions.bulkGet(data.transactions.map((entry) => entry.id));
  const targetFinanceTotal = storedTransactions.reduce((sum, entry) => sum + (entry?.legacyAmountMajor ?? 0), 0);
  if (!Object.is(sourceFinanceTotal, targetFinanceTotal)) {
    throw new MigrationError("Kritischer Finanzvergleich fehlgeschlagen; die Source of Truth bleibt unverändert.");
  }

  const sourceNoteContent = data.noteBlocks.map((block) => block.content).join("\u0000");
  const targetNoteContent = (await db.noteBlocks.bulkGet(data.noteBlocks.map((block) => block.id)))
    .map((block) => block?.content ?? "")
    .join("\u0000");
  if (sourceNoteContent !== targetNoteContent) {
    throw new MigrationError("Kritischer Notizvergleich fehlgeschlagen; die Source of Truth bleibt unverändert.");
  }

  return result;
}

async function createAndVerifyBackup(
  db: RedDatabase,
  payload: string,
  now: string,
): Promise<LegacyBackupRecord> {
  const digest = await sha256(payload);
  const backup: LegacyBackupRecord = {
    id: `${LEGACY_KERNEL_MIGRATION_ID}:${now}`,
    migrationId: LEGACY_KERNEL_MIGRATION_ID,
    createdAt: now,
    sourceKey: "meinOrganizer_v4",
    payload,
    sha256: digest,
  };
  await db.legacyBackups.put(backup);
  const stored = await db.legacyBackups.get(backup.id);
  if (!stored || stored.sha256 !== digest || await sha256(stored.payload) !== digest) {
    throw new MigrationError("Die Vor-Migrations-Sicherung konnte nicht verifiziert werden.");
  }
  return backup;
}

function auditRecord(status: AuditEntryRecord["status"], now: string): AuditEntryRecord {
  return {
    id: `audit:${LEGACY_KERNEL_MIGRATION_ID}:${now}:${status}`,
    createdAt: now,
    updatedAt: now,
    revision: 1,
    action: "migration",
    status,
    actor: "system",
    details: { migrationId: LEGACY_KERNEL_MIGRATION_ID },
  };
}

export async function migrateLegacyDatabase(
  db: RedDatabase,
  legacy: DB,
  rawPayload = JSON.stringify(legacy),
  now = new Date().toISOString(),
): Promise<MigrationRecord> {
  const previous = await db.migrations.get(LEGACY_KERNEL_MIGRATION_ID);
  if (previous?.status === "completed") return previous;

  const data = mapLegacyDb(legacy, now);
  const countsBefore = mappedCounts(data);
  const running: MigrationRecord = {
    migrationId: LEGACY_KERNEL_MIGRATION_ID,
    fromVersion: LEGACY_SOURCE_VERSION,
    toVersion: KERNEL_TARGET_VERSION,
    startedAt: now,
    status: "running",
    countsBefore,
    countsAfter: {},
    errors: [],
  };
  await db.migrations.put(running);
  await db.auditEntries.put(auditRecord("started", now));

  try {
    await createAndVerifyBackup(db, rawPayload, now);
    await putMappedData(db, data);
    const countsAfter = await verifyMappedData(db, data);
    for (const tableName of LEGACY_MAPPED_TABLES) {
      if (countsAfter[tableName] !== countsBefore[tableName]) {
        throw new MigrationError(`Mengenvergleich für ${tableName} fehlgeschlagen.`);
      }
    }

    const completedAt = new Date().toISOString();
    const completed: MigrationRecord = {
      ...running,
      completedAt,
      status: "completed",
      countsAfter,
    };
    await db.transaction("rw", [db.migrations, db.meta, db.auditEntries], async () => {
      await db.migrations.put(completed);
      await db.meta.put({ key: "legacyMigrationReady", value: true, updatedAt: completedAt });
      await db.meta.put({ key: "legacyStorageRetained", value: true, updatedAt: completedAt });
      await db.auditEntries.put(auditRecord("completed", completedAt));
    });
    announceKernelTablesChanged([...LEGACY_MAPPED_TABLES, "migrations", "meta"]);
    kernelEventBus.emit("kernel.migration.completed", { migrationId: LEGACY_KERNEL_MIGRATION_ID, completedAt }, "legacyMigration");
    return completed;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const failedAt = new Date().toISOString();
    const failed: MigrationRecord = {
      ...running,
      status: "failed",
      completedAt: failedAt,
      errors: [message],
    };
    await db.transaction("rw", [db.migrations, db.meta, db.auditEntries], async () => {
      await db.migrations.put(failed);
      await db.meta.put({ key: "legacyMigrationReady", value: false, updatedAt: failedAt });
      await db.meta.put({ key: "legacyMigrationError", value: message, updatedAt: failedAt });
      await db.auditEntries.put(auditRecord("failed", failedAt));
    });
    kernelEventBus.emit("kernel.migration.failed", { migrationId: LEGACY_KERNEL_MIGRATION_ID, message }, "legacyMigration");
    throw new MigrationError("Datenmigration konnte nicht vollständig abgeschlossen werden.", error);
  }
}

export async function getLegacyMigrationStatus(db: RedDatabase): Promise<MigrationRecord | undefined> {
  return db.migrations.get(LEGACY_KERNEL_MIGRATION_ID);
}
