import type { Table } from "dexie";
import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { z } from "zod";
import { createEntityBase } from "../core/entity";
import type { RedDatabase } from "../database/RedDatabase";
import { RED_DATABASE_VERSION } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import { StorageError, ValidationError } from "../errors/KernelError";

const manifestSchema = z.object({
  format: z.literal("BABAT_RED_BACKUP"),
  formatVersion: z.literal(2),
  databaseVersion: z.number().int().positive(),
  createdAt: z.string().datetime(),
  appVersion: z.string(),
  tables: z.record(z.string(), z.number().int().nonnegative()),
  files: z.number().int().nonnegative(),
});
export type BackupV2Manifest = z.infer<typeof manifestSchema>;
export interface BackupPreview { manifest: BackupV2Manifest; counts: Record<string, number>; warnings: string[]; }

type UnknownRecord = Record<string, unknown>;
type UnknownTable = Table<UnknownRecord, IDBValidKey>;

function asUnknownTable(table: Table): UnknownTable { return table as unknown as UnknownTable; }
function ndjson(records: UnknownRecord[]): Uint8Array { return strToU8(records.map((record) => JSON.stringify(record)).join("\n")); }
function parseNdjson(bytes: Uint8Array): UnknownRecord[] {
  const text = strFromU8(bytes).trim();
  if (!text) return [];
  return text.split("\n").map((line) => {
    const parsed: unknown = JSON.parse(line);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new ValidationError("Backup enthält einen ungültigen Datensatz.");
    return parsed as UnknownRecord;
  });
}

async function checksum(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes as BufferSource);
  return [...new Uint8Array(digest)].map((value) => value.toString(16).padStart(2, "0")).join("");
}

export async function createBackupV2(database: RedDatabase = getRedDatabase(), appVersion = "2031-v2"): Promise<Uint8Array> {
  const archive: Record<string, Uint8Array> = {};
  const counts: Record<string, number> = {};
  for (const table of database.tables) {
    if (table.name === "fileBlobs") continue;
    const records = await asUnknownTable(table).toArray();
    counts[table.name] = records.length;
    archive[`data/${table.name}.ndjson`] = ndjson(records);
  }
  const blobs = await database.fileBlobs.toArray();
  for (const record of blobs) archive[`files/${encodeURIComponent(record.id)}`] = new Uint8Array(await record.blob.arrayBuffer());
  const manifest: BackupV2Manifest = {
    format: "BABAT_RED_BACKUP", formatVersion: 2, databaseVersion: RED_DATABASE_VERSION,
    createdAt: new Date().toISOString(), appVersion, tables: counts, files: blobs.length,
  };
  archive["manifest.json"] = strToU8(JSON.stringify(manifest, null, 2));
  const checksums: Record<string, string> = {};
  for (const [path, content] of Object.entries(archive)) checksums[path] = await checksum(content);
  archive["checksums.json"] = strToU8(JSON.stringify(checksums, null, 2));
  return zipSync(archive, { level: 6 });
}

async function unpack(bytes: Uint8Array): Promise<{ archive: Record<string, Uint8Array>; preview: BackupPreview }> {
  let archive: Record<string, Uint8Array>;
  try { archive = unzipSync(bytes); } catch { throw new ValidationError("Die .redbackup-Datei ist beschädigt oder kein gültiger Container."); }
  const manifestBytes = archive["manifest.json"];
  if (!manifestBytes) throw new ValidationError("Backup-Manifest fehlt.");
  const checksumBytes = archive["checksums.json"];
  if (!checksumBytes) throw new ValidationError("Backup-Prüfsummen fehlen.");
  const checksums = z.record(z.string(), z.string().regex(/^[a-f0-9]{64}$/)).parse(JSON.parse(strFromU8(checksumBytes)) as unknown);
  for (const [path, expected] of Object.entries(checksums)) {
    const content = archive[path];
    if (!content || await checksum(content) !== expected) throw new ValidationError(`Backup-Prüfsumme ist ungültig: ${path}`);
  }
  const manifest = manifestSchema.parse(JSON.parse(strFromU8(manifestBytes)) as unknown);
  const counts: Record<string, number> = {};
  for (const [table, expected] of Object.entries(manifest.tables)) {
    const file = archive[`data/${table}.ndjson`];
    if (!file) throw new ValidationError(`Backup-Tabelle fehlt: ${table}`);
    counts[table] = parseNdjson(file).length;
    if (counts[table] !== expected) throw new ValidationError(`Backup-Anzahl stimmt für ${table} nicht.`);
  }
  const fileCount = Object.keys(archive).filter((path) => path.startsWith("files/")).length;
  if (fileCount !== manifest.files) throw new ValidationError("Dateianzahl im Backup stimmt nicht.");
  return { archive, preview: { manifest, counts, warnings: manifest.databaseVersion > RED_DATABASE_VERSION ? ["Das Backup stammt aus einer neueren Datenbankversion."] : [] } };
}

export async function inspectBackupV2(bytes: Uint8Array): Promise<BackupPreview> { return (await unpack(bytes)).preview; }

export async function restoreBackupV2(bytes: Uint8Array, confirmed: boolean, database: RedDatabase = getRedDatabase()): Promise<void> {
  if (!confirmed) throw new ValidationError("Backup-Wiederherstellung erfordert eine ausdrückliche Bestätigung.");
  const { archive, preview } = await unpack(bytes);
  if (preview.manifest.databaseVersion > RED_DATABASE_VERSION) throw new ValidationError("Backup-Version ist neuer als diese BABAT-RED-Version.");
  const recovery = await createBackupV2(database, "pre-restore-recovery");
  const recoveryBlob = new Blob([recovery.buffer as ArrayBuffer], { type: "application/x-babat-red-backup" });
  const tables = database.tables;
  try {
    await database.transaction("rw", tables, async () => {
      for (const table of tables) {
        const typed = asUnknownTable(table);
        await typed.clear();
        if (table.name === "fileBlobs") {
          const files = Object.entries(archive).filter(([path]) => path.startsWith("files/"));
          await database.fileBlobs.bulkAdd(files.map(([path, data]) => ({ id: decodeURIComponent(path.slice(6)), blob: new Blob([data.buffer as ArrayBuffer]) })));
          continue;
        }
        const file = archive[`data/${table.name}.ndjson`];
        if (file) await typed.bulkAdd(parseNdjson(file));
      }
      await database.auditEntries.add({ ...createEntityBase("audit"), action: "backup.restore", actor: "user", status: "completed", details: { formatVersion: 2 } });
      await database.meta.put({ key: "backup.lastRecoveryBlob", value: recoveryBlob, updatedAt: new Date().toISOString() });
    });
  } catch (error) {
    throw new StorageError("Backup konnte nicht atomar wiederhergestellt werden; bestehende Daten bleiben aktiv.", { cause: String(error) });
  }
}
