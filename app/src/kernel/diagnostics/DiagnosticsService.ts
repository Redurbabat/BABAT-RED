import type { RedDatabase } from "../database/RedDatabase";
import { RED_DATABASE_VERSION, RED_DATABASE_NAME } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import { getKernelStartupSnapshot } from "../startup/kernelStartupState";
import { DataCutoverRegistry, type DataGroup } from "../database/cutover/DataCutoverRegistry";

export interface DiagnosticReport {
  generatedAt: string; appVersion: string; databaseName: string; databaseVersion: number;
  migrationStatus: string; storage?: { usage: number; quota: number }; lastBackup?: string;
  pendingOperations: number; failedOperations: number; failedMigrations: number; serviceWorker: boolean;
  serviceWorkerVersion?: string; structuredRecords: number; fileStorageBytes: number;
  localDevice?: { deviceId: string; deviceName: string }; notificationCount: number;
  dataAuthority: { kernel: DataGroup[]; legacy: DataGroup[] };
}
export class DiagnosticsService {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }
  async report(appVersion = "2031-v2"): Promise<DiagnosticReport> {
    const [estimate, pending, failed, migrations, backup, identity, fileStorageBytes, notificationCount, structuredCounts, cacheNames] = await Promise.all([
      navigator.storage?.estimate?.(), this.database.operations.where("status").equals("pending").count(),
      this.database.operations.where("status").equals("failed").count(), this.database.migrations.where("status").equals("failed").count(),
      this.database.meta.get("backup.lastCreatedAt"),
      this.database.meta.get("identity.local"),
      this.database.fileMetadata.filter((file) => !file.deletedAt).toArray().then((files) => files.reduce((total, file) => total + file.size, 0)),
      this.database.notifications.filter((notification) => !notification.deletedAt).count(),
      Promise.all([
        this.database.tasks.count(), this.database.calendarEvents.count(), this.database.projects.count(),
        this.database.notes.count(), this.database.documents.count(), this.database.healthMetrics.count(),
        this.database.workouts.count(), this.database.transactions.count(), this.database.budgets.count(),
        this.database.learningCards.count(), this.database.entities.count(), this.database.relations.count(),
      ]),
      typeof caches === "undefined" ? Promise.resolve([]) : caches.keys().catch(() => []),
    ]);
    const identityValue = identity?.value && typeof identity.value === "object"
      ? identity.value as Record<string, unknown>
      : undefined;
    const localDevice = identityValue
      && typeof identityValue.deviceId === "string"
      && typeof identityValue.deviceName === "string"
      ? { deviceId: identityValue.deviceId, deviceName: identityValue.deviceName }
      : undefined;
    const serviceWorkerVersion = cacheNames.find((name) => name.startsWith("babat-red-react-"));
    const cutover = await new DataCutoverRegistry(this.database).list();
    return { generatedAt: new Date().toISOString(), appVersion, databaseName: RED_DATABASE_NAME, databaseVersion: RED_DATABASE_VERSION, migrationStatus: getKernelStartupSnapshot().status,
      storage: estimate ? { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 } : undefined,
      lastBackup: typeof backup?.value === "string" ? backup.value : undefined, pendingOperations: pending, failedOperations: failed, failedMigrations: migrations,
      serviceWorker: "serviceWorker" in navigator, serviceWorkerVersion, structuredRecords: structuredCounts.reduce((total, count) => total + count, 0),
      fileStorageBytes, localDevice, notificationCount,
      dataAuthority: {
        kernel: cutover.filter((state) => state.authority === "kernel").map((state) => state.group),
        legacy: cutover.filter((state) => state.authority === "legacy").map((state) => state.group),
      } };
  }
}
