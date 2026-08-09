import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";

export class LocalTelemetryService {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }
  async increment(metric: "app.start" | "search.used" | "capture.used" | "backup.created"): Promise<void> {
    const key = `telemetry.local.${metric}`; const record = await this.database.meta.get(key); const count = typeof record?.value === "number" ? record.value : 0;
    await this.database.meta.put({ key, value: count + 1, updatedAt: new Date().toISOString() });
  }
  async report(): Promise<Record<string, number>> {
    const rows = await this.database.meta.where("key").startsWith("telemetry.local.").toArray();
    return Object.fromEntries(rows.map((row) => [row.key.replace("telemetry.local.", ""), typeof row.value === "number" ? row.value : 0]));
  }
}
