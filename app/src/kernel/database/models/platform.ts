import type { EntityBase } from "../../core/entity";
import type { AnyKernelEvent } from "../../events/eventMap";
import type { PrivacyClass } from "../../privacy/privacy";

export interface MetaRecord {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface SettingsRecord {
  key: string;
  value: unknown;
  updatedAt: string;
  privacyClass: PrivacyClass;
}

export type StoredKernelEvent = AnyKernelEvent;

export interface AiThreadRecord extends EntityBase {
  title: string;
  provider?: "local" | "cloud";
  requestedScopes: string[];
  privacyClass: PrivacyClass;
}

export interface AiMessageRecord extends EntityBase {
  threadId: string;
  role: "user" | "assistant" | "system";
  content: string;
  privacyClass: PrivacyClass;
}

export interface AutomationRuleRecord extends EntityBase {
  title: string;
  trigger: Record<string, unknown>;
  conditions: Array<Record<string, unknown>>;
  actions: Array<Record<string, unknown>>;
  enabled: boolean;
  requiresConfirmation: boolean;
  legacyId?: string;
}

export interface AutomationRunRecord extends EntityBase {
  ruleId: string;
  startedAt: string;
  completedAt?: string;
  status: "running" | "completed" | "failed" | "cancelled";
  errorCode?: string;
}

export interface OperationRecord extends EntityBase {
  deviceId: string;
  entityType: string;
  entityId: string;
  action: "create" | "update" | "delete";
  baseRevision: number;
  changes: Record<string, unknown>;
  status: "pending" | "syncing" | "synced" | "conflict" | "failed";
}

export interface SyncStateRecord {
  key: string;
  value: unknown;
  updatedAt: string;
}

export interface NotificationRecord extends EntityBase {
  type: "reminder" | "warning" | "success" | "aiSuggestion" | "sync" | "system";
  title: string;
  message?: string;
  readAt?: string;
  route?: string;
  privacyClass: PrivacyClass;
}

export interface AuditEntryRecord extends EntityBase {
  action: "backup.restore" | "migration" | "data.cutover" | "ai.write" | "sync.conflict" | "delete" | "bulk.edit" | "permission.change" | "jarvis.tool";
  entityType?: string;
  entityId?: string;
  status: "started" | "completed" | "failed";
  actor: "user" | "system" | "ai";
  details?: Record<string, string | number | boolean>;
}

export interface MigrationRecord {
  migrationId: string;
  fromVersion: number;
  toVersion: number;
  startedAt: string;
  completedAt?: string;
  status: "running" | "completed" | "failed";
  countsBefore: Record<string, number>;
  countsAfter: Record<string, number>;
  errors: string[];
}

export interface LegacyBackupRecord {
  id: string;
  migrationId: string;
  createdAt: string;
  sourceKey: string;
  payload: string;
  sha256: string;
}

export interface VaultEntryRecord extends EntityBase {
  service: string;
  username: string;
  encryptedSecret: unknown;
  note?: string;
  legacyId?: string;
  privacyClass: "neverAi";
}

export interface JournalEntryRecord extends EntityBase {
  date: string;
  mood?: string;
  encryptedContent?: unknown;
  localContent?: string;
  gratitude?: string;
  legacyId?: string;
  privacyClass: "neverAi";
}

export interface IntimaRecord extends EntityBase {
  kind: "settings" | "reflection";
  payload: unknown;
  legacyId?: string;
  privacyClass: "neverAi";
}
