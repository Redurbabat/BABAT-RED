import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { RedDatabase } from "../RedDatabase";
import { DataCutoverRegistry, type CutoverProof } from "./DataCutoverRegistry";

const databases: RedDatabase[] = [];
const completeProof: CutoverProof = {
  countsBefore: 12,
  countsAfter: 12,
  criticalValuesMatch: true,
  idempotenceTested: true,
  rollbackTested: true,
  multiTabTested: true,
  successfulStarts: 3,
  backupId: "backup:test",
};

afterEach(async () => {
  for (const database of databases.splice(0)) {
    database.close();
    await database.delete();
  }
});

describe("DataCutoverRegistry", () => {
  it("bleibt ohne expliziten Nachweis legacy-autoritativ", async () => {
    const database = new RedDatabase(`cutover-default-${crypto.randomUUID()}`);
    databases.push(database);
    expect(await new DataCutoverRegistry(database).get("tasks")).toEqual({ group: "tasks", authority: "legacy" });
  });

  it("sperrt Cutover vor erfolgreicher Migration", async () => {
    const database = new RedDatabase(`cutover-locked-${crypto.randomUUID()}`);
    databases.push(database);
    await expect(new DataCutoverRegistry(database).activateKernelAuthority("tasks", completeProof)).rejects.toThrow(/Migration/);
  });

  it("fordert Backup, Mengen, kritische Werte, Idempotenz, Rollback, Multi-Tab und drei Starts", async () => {
    const database = new RedDatabase(`cutover-proof-${crypto.randomUUID()}`);
    databases.push(database);
    await database.meta.put({ key: "legacyMigrationReady", value: true, updatedAt: new Date().toISOString() });
    await expect(new DataCutoverRegistry(database).activateKernelAuthority("tasks", { ...completeProof, rollbackTested: false })).rejects.toThrow(/unvollständig/);
  });

  it("aktiviert atomar, idempotent und mit inhaltsfreiem Audit-Eintrag", async () => {
    const database = new RedDatabase(`cutover-complete-${crypto.randomUUID()}`);
    databases.push(database);
    await database.meta.put({ key: "legacyMigrationReady", value: true, updatedAt: new Date().toISOString() });
    const registry = new DataCutoverRegistry(database);
    const activated = await registry.activateKernelAuthority("tasks", completeProof, "2026-08-09T12:00:00.000Z");
    expect(activated.authority).toBe("kernel");
    expect(await registry.activateKernelAuthority("tasks", completeProof)).toEqual(activated);
    const audits = await database.auditEntries.where("action").equals("data.cutover").toArray();
    expect(audits).toHaveLength(1);
    expect(audits[0]?.details).not.toHaveProperty("content");
  });
});
