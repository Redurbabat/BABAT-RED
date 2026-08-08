import type { RedDatabase } from "../database/RedDatabase";
import { RED_DATABASE_VERSION, RED_DATABASE_NAME } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import { getKernelStartupSnapshot } from "../startup/kernelStartupState";

export interface DiagnosticReport {
  generatedAt: string; appVersion: string; databaseName: string; databaseVersion: number;
  migrationStatus: string; storage?: { usage: number; quota: number }; lastBackup?: string;
  pendingOperations: number; failedOperations: number; failedMigrations: number; serviceWorker: boolean;
}
export class DiagnosticsService {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }
  async report(appVersion = "2031-v2"): Promise<DiagnosticReport> {
    const [estimate, pending, failed, migrations, backup] = await Promise.all([
      navigator.storage?.estimate?.(), this.database.operations.where("status").equals("pending").count(),
      this.database.operations.where("status").equals("failed").count(), this.database.migrations.where("status").equals("failed").count(),
      this.database.meta.get("backup.lastCreatedAt"),
    ]);
    return { generatedAt: new Date().toISOString(), appVersion, databaseName: RED_DATABASE_NAME, databaseVersion: RED_DATABASE_VERSION, migrationStatus: getKernelStartupSnapshot().status,
      storage: estimate ? { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 } : undefined,
      lastBackup: typeof backup?.value === "string" ? backup.value : undefined, pendingOperations: pending, failedOperations: failed, failedMigrations: migrations, serviceWorker: "serviceWorker" in navigator };
  }
}
