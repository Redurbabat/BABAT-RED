import { createEntityBase } from "../core/entity";
import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import type { FileMetadataRecord } from "../database/models/files";

async function sha256(blob: Blob): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export class FileStorageService {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }

  async store(file: File, privacyClass: FileMetadataRecord["privacyClass"] = "sensitive"): Promise<FileMetadataRecord> {
    const hash = await sha256(file);
    const duplicate = await this.database.fileMetadata.where("sha256").equals(hash).first();
    if (duplicate && !duplicate.deletedAt) return duplicate;
    const base = createEntityBase();
    let storageKind: FileMetadataRecord["storageKind"] = "indexedDb";
    let storageRef: string = base.id;
    const storage = navigator.storage as StorageManager & { getDirectory?: () => Promise<FileSystemDirectoryHandle> };
    if (storage.getDirectory) {
      const root = await storage.getDirectory();
      const handle = await root.getFileHandle(hash, { create: true });
      const writable = await handle.createWritable();
      await writable.write(file);
      await writable.close();
      storageKind = "opfs";
      storageRef = hash;
    } else {
      await this.database.fileBlobs.put({ id: base.id, blob: file, sha256: hash });
    }
    const metadata: FileMetadataRecord = { ...base, name: file.name, mimeType: file.type || "application/octet-stream", size: file.size, sha256: hash, storageRef, storageKind, tags: [], privacyClass };
    await this.database.fileMetadata.add(metadata);
    return metadata;
  }
}
