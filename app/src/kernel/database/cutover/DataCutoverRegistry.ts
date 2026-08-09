import type { RedDatabase } from "../RedDatabase";
import { getRedDatabase } from "../databaseInstance";
import { createEntityBase } from "../../core/entity";
import { MigrationError } from "../../errors/KernelError";

export type DataGroup =
  | "tasks"
  | "calendar"
  | "projects"
  | "contacts"
  | "notes"
  | "documents"
  | "fileMetadata"
  | "healthMetrics"
  | "workouts"
  | "nutrition"
  | "finance"
  | "learning"
  | "notifications"
  | "settings";

export type DataAuthority = "legacy" | "kernel";

export interface CutoverProof {
  countsBefore: number;
  countsAfter: number;
  criticalValuesMatch: boolean;
  idempotenceTested: boolean;
  rollbackTested: boolean;
  multiTabTested: boolean;
  successfulStarts: number;
  backupId: string;
}

export interface DataCutoverState {
  group: DataGroup;
  authority: DataAuthority;
  activatedAt?: string;
  proof?: CutoverProof;
}

export const DATA_GROUPS: readonly DataGroup[] = [
  "tasks", "calendar", "projects", "contacts", "notes", "documents", "fileMetadata",
  "healthMetrics", "workouts", "nutrition", "finance", "learning", "notifications", "settings",
];

const metaKey = (group: DataGroup) => `dataCutover.${group}`;

function isProofComplete(proof: CutoverProof): boolean {
  return proof.countsBefore === proof.countsAfter
    && proof.criticalValuesMatch
    && proof.idempotenceTested
    && proof.rollbackTested
    && proof.multiTabTested
    && proof.successfulStarts >= 3
    && proof.backupId.trim().length > 0;
}

export class DataCutoverRegistry {
  private readonly database: RedDatabase;

  constructor(database: RedDatabase = getRedDatabase()) {
    this.database = database;
  }

  async get(group: DataGroup): Promise<DataCutoverState> {
    const record = await this.database.meta.get(metaKey(group));
    if (!record?.value || typeof record.value !== "object") return { group, authority: "legacy" };
    const value = record.value as Partial<DataCutoverState>;
    return value.group === group && value.authority === "kernel"
      ? { group, authority: "kernel", activatedAt: value.activatedAt, proof: value.proof }
      : { group, authority: "legacy" };
  }

  async list(): Promise<DataCutoverState[]> {
    return Promise.all(DATA_GROUPS.map((group) => this.get(group)));
  }

  async activateKernelAuthority(group: DataGroup, proof: CutoverProof, now = new Date().toISOString()): Promise<DataCutoverState> {
    const migrationReady = await this.database.meta.get("legacyMigrationReady");
    if (migrationReady?.value !== true) {
      throw new MigrationError(`${group}: Kernel-Cutover ist vor abgeschlossener Migration gesperrt.`);
    }
    if (!isProofComplete(proof)) {
      throw new MigrationError(`${group}: Cutover-Nachweis ist unvollständig.`);
    }
    const current = await this.get(group);
    if (current.authority === "kernel") return current;
    const state: DataCutoverState = { group, authority: "kernel", activatedAt: now, proof };
    await this.database.transaction("rw", [this.database.meta, this.database.auditEntries], async () => {
      await this.database.meta.put({ key: metaKey(group), value: state, updatedAt: now });
      await this.database.auditEntries.put({
        ...createEntityBase(`audit:data-cutover:${group}:${now}`, now),
        action: "data.cutover",
        status: "completed",
        actor: "system",
        entityType: "dataGroup",
        entityId: group,
        details: {
          countsBefore: proof.countsBefore,
          countsAfter: proof.countsAfter,
          successfulStarts: proof.successfulStarts,
          backupId: proof.backupId,
        },
      });
    });
    return state;
  }
}
