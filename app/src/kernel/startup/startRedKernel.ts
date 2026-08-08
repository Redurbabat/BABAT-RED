import type { DB } from "../../database/schema";
import { dbStore, vollstaendigerPayload } from "../../database/store";
import { istDemoModus } from "../../database/demoModus";
import { getRedDatabase, isKernelDatabaseSupported } from "../database/databaseInstance";
import { LEGACY_KERNEL_MIGRATION_ID, migrateLegacyDatabase } from "../database/migration/legacyMigration";
import { kernelEventBus } from "../events/eventBus";
import { updateKernelStartup } from "./kernelStartupState";
import { AutomationEngine } from "../automation/AutomationEngine";
import { IdentityService } from "../identity/IdentityService";
import { LocalTelemetryService } from "../telemetry-local/LocalTelemetryService";

let startupPromise: Promise<void> | undefined;
let eventPersistenceInstalled = false;
let platformServicesStarted = false;
const automationEngine = new AutomationEngine();

async function startPlatformServices(): Promise<void> {
  if (platformServicesStarted) return;
  platformServicesStarted = true;
  await new IdentityService().getOrCreate();
  await new LocalTelemetryService().increment("app.start");
  automationEngine.start();
}

async function completeLegacySnapshot(): Promise<{ data: DB; payload: string }> {
  const data = structuredClone(dbStore.getSnapshot());
  if (data.migrationen?.dokumente === "kopiert") {
    const { metaAlle } = await import("../../apps/documents/dokumente/services/DokumenteService");
    data.dokumente = await metaAlle();
  }
  return { data, payload: JSON.stringify(data) };
}

function installEventPersistence(): void {
  if (eventPersistenceInstalled) return;
  eventPersistenceInstalled = true;
  kernelEventBus.subscribeAll(async (event) => {
    try {
      await getRedDatabase().events.put(event);
    } catch (error) {
      console.error("RED Kernel Event konnte nicht lokal protokolliert werden:", error);
    }
  });
}

async function runStartup(): Promise<void> {
  if (istDemoModus()) {
    updateKernelStartup({ status: "demo", message: "Demo-Daten bleiben vollständig vom echten Kernel getrennt." });
    return;
  }
  if (!isKernelDatabaseSupported()) {
    updateKernelStartup({ status: "unsupported", message: "IndexedDB ist nicht verfügbar; der sichere Legacy-Speicher bleibt aktiv." });
    return;
  }

  updateKernelStartup({ status: "running", migrationId: LEGACY_KERNEL_MIGRATION_ID });
  try {
    const snapshot = await completeLegacySnapshot();
    const result = await migrateLegacyDatabase(getRedDatabase(), snapshot.data, snapshot.payload);
    installEventPersistence();
    await startPlatformServices();
    updateKernelStartup({
      status: "ready",
      migrationId: result.migrationId,
      message: "RED Kernel und strukturierte lokale Datenbank sind bereit.",
    });
  } catch (error) {
    updateKernelStartup({
      status: "failed",
      migrationId: LEGACY_KERNEL_MIGRATION_ID,
      message: error instanceof Error ? error.message : "Datenmigration konnte nicht vollständig abgeschlossen werden.",
    });
    throw error;
  }
}

export function startRedKernel(): Promise<void> {
  startupPromise ??= runStartup().catch((error: unknown) => {
    console.error("RED Kernel konnte nicht gestartet werden; Legacy-Daten bleiben autoritativ:", error);
  });
  return startupPromise;
}

export function retryRedKernelStartup(): Promise<void> {
  startupPromise = undefined;
  return startRedKernel();
}

export function exportLegacyRecoveryPayload(): string {
  return vollstaendigerPayload();
}
