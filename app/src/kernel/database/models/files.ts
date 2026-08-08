import type { EntityBase } from "../../core/entity";
import type { PrivacyClass } from "../../privacy/privacy";

export type FileStorageKind = "opfs" | "indexedDb" | "external";

export interface FileMetadataRecord extends EntityBase {
  name: string;
  mimeType: string;
  size: number;
  sha256?: string;
  storageRef?: string;
  storageKind: FileStorageKind;
  tags: string[];
  notes?: string;
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface FileBlobRecord {
  id: string;
  blob: Blob;
  sha256?: string;
}

export interface DocumentRecord extends EntityBase {
  fileId: string;
  title: string;
  documentType: string;
  projectId?: string;
  privacyClass: PrivacyClass;
}
