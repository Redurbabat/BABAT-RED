import "fake-indexeddb/auto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createEntityBase } from "../core/entity";
import { RedDatabase } from "../database/RedDatabase";
import { DiagnosticsService } from "./DiagnosticsService";

const databases: RedDatabase[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  for (const database of databases.splice(0)) {
    database.close();
    await database.delete();
  }
});

describe("DiagnosticsService", () => {
  it("liefert nur technische Kennzahlen ohne Inhaltsfelder", async () => {
    const database = new RedDatabase(`diagnostics-test-${crypto.randomUUID()}`);
    databases.push(database);
    Object.defineProperty(navigator, "storage", {
      configurable: true,
      value: { estimate: vi.fn().mockResolvedValue({ usage: 1_024, quota: 8_192 }) },
    });
    const now = "2026-08-09T10:00:00.000Z";
    await database.meta.put({
      key: "identity.local",
      value: { deviceId: "device-local", deviceName: "Testgerät", createdAt: now, privateNote: "nicht exportieren" },
      updatedAt: now,
    });
    await database.tasks.put({
      ...createEntityBase("task-1", now),
      title: "Privater Inhalt darf nicht im Report stehen",
      status: "open",
      priority: "high",
      source: "system",
      privacyClass: "normal",
    });
    await database.fileMetadata.put({
      ...createEntityBase("file-1", now),
      name: "privat.pdf",
      mimeType: "application/pdf",
      size: 2_048,
      storageKind: "indexedDb",
      storageRef: "blob-1",
      tags: [],
      privacyClass: "sensitive",
    });
    await database.operations.put({
      ...createEntityBase("operation-1", now),
      deviceId: "device-local",
      entityType: "task",
      entityId: "task-1",
      action: "update",
      baseRevision: 1,
      changes: { title: "Geheim" },
      status: "failed",
    });

    const report = await new DiagnosticsService(database).report("test-version");

    expect(report.appVersion).toBe("test-version");
    expect(report.structuredRecords).toBe(1);
    expect(report.fileStorageBytes).toBe(2_048);
    expect(report.failedOperations).toBe(1);
    expect(report.localDevice?.deviceName).toBe("Testgerät");
    expect(JSON.stringify(report)).not.toContain("Privater Inhalt");
    expect(JSON.stringify(report)).not.toContain("privat.pdf");
    expect(JSON.stringify(report)).not.toContain("Geheim");
    expect(JSON.stringify(report)).not.toContain("nicht exportieren");
  });
});
