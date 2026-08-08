import { createEntityBase } from "../core/entity";
import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import type { OperationRecord } from "../database/models/platform";

export interface QueueOperationInput {
  deviceId: string; entityType: string; entityId: string; action: OperationRecord["action"];
  baseRevision: number; changes: Record<string, unknown>;
}

export class SyncOutbox {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }
  async enqueue(input: QueueOperationInput): Promise<OperationRecord> {
    const operation: OperationRecord = { ...createEntityBase("operation"), ...input, status: "pending" };
    await this.database.operations.add(operation);
    return operation;
  }
  listPending(limit = 100): Promise<OperationRecord[]> {
    return this.database.operations.where("status").equals("pending").limit(limit).sortBy("createdAt");
  }
  async mark(id: string, status: OperationRecord["status"]): Promise<void> {
    await this.database.operations.update(id, { status, updatedAt: new Date().toISOString() });
  }
}
