import Dexie, { type EntityTable } from "dexie";
import type { CalendarEventRecord, ContactRecord, ProjectRecord, ReminderRecord, TaskRecord } from "./models/productivity";
import type { GraphEntityRecord, GraphRelationRecord, LearningCardRecord, LearningReviewRecord, LearningSessionRecord, NoteBlockRecord, NoteRecord } from "./models/knowledge";
import type { FoodRecord, HealthMetricRecord, MealEntryRecord, MealRecord, WorkoutExerciseRecord, WorkoutRecord, WorkoutSetRecord } from "./models/health";
import type { BudgetRecord, FinanceAccountRecord, TransactionRecord } from "./models/finance";
import type { DocumentRecord, FileBlobRecord, FileMetadataRecord } from "./models/files";
import type {
  AiMessageRecord,
  AiThreadRecord,
  AuditEntryRecord,
  AutomationRuleRecord,
  AutomationRunRecord,
  IntimaRecord,
  JournalEntryRecord,
  LegacyBackupRecord,
  MetaRecord,
  MigrationRecord,
  NotificationRecord,
  OperationRecord,
  SettingsRecord,
  StoredKernelEvent,
  SyncStateRecord,
  VaultEntryRecord,
} from "./models/platform";
import type { DevicePairingRecord, DeviceRecord } from "./models/devices";

export const RED_DATABASE_NAME = "babat-red-kernel";
/* 1 -> 2 (Stufe C, Geräte-Netzwerk): NUR zwei neue Tabellen, keine
 * Datenwanderung. Version 1 bleibt unten deklariert, damit Dexie den Weg
 * von einer bestehenden Installation kennt. */
export const RED_DATABASE_VERSION = 2;

export class RedDatabase extends Dexie {
  meta!: EntityTable<MetaRecord, "key">;
  settings!: EntityTable<SettingsRecord, "key">;
  events!: EntityTable<StoredKernelEvent, "id">;
  tasks!: EntityTable<TaskRecord, "id">;
  calendarEvents!: EntityTable<CalendarEventRecord, "id">;
  projects!: EntityTable<ProjectRecord, "id">;
  contacts!: EntityTable<ContactRecord, "id">;
  reminders!: EntityTable<ReminderRecord, "id">;
  notes!: EntityTable<NoteRecord, "id">;
  noteBlocks!: EntityTable<NoteBlockRecord, "id">;
  documents!: EntityTable<DocumentRecord, "id">;
  fileMetadata!: EntityTable<FileMetadataRecord, "id">;
  fileBlobs!: EntityTable<FileBlobRecord, "id">;
  healthMetrics!: EntityTable<HealthMetricRecord, "id">;
  workouts!: EntityTable<WorkoutRecord, "id">;
  workoutExercises!: EntityTable<WorkoutExerciseRecord, "id">;
  workoutSets!: EntityTable<WorkoutSetRecord, "id">;
  foods!: EntityTable<FoodRecord, "id">;
  meals!: EntityTable<MealRecord, "id">;
  mealEntries!: EntityTable<MealEntryRecord, "id">;
  financeAccounts!: EntityTable<FinanceAccountRecord, "id">;
  transactions!: EntityTable<TransactionRecord, "id">;
  budgets!: EntityTable<BudgetRecord, "id">;
  learningCards!: EntityTable<LearningCardRecord, "id">;
  learningReviews!: EntityTable<LearningReviewRecord, "id">;
  learningSessions!: EntityTable<LearningSessionRecord, "id">;
  aiThreads!: EntityTable<AiThreadRecord, "id">;
  aiMessages!: EntityTable<AiMessageRecord, "id">;
  automationRules!: EntityTable<AutomationRuleRecord, "id">;
  automationRuns!: EntityTable<AutomationRunRecord, "id">;
  entities!: EntityTable<GraphEntityRecord, "id">;
  relations!: EntityTable<GraphRelationRecord, "id">;
  operations!: EntityTable<OperationRecord, "id">;
  syncState!: EntityTable<SyncStateRecord, "key">;
  notifications!: EntityTable<NotificationRecord, "id">;
  auditEntries!: EntityTable<AuditEntryRecord, "id">;
  migrations!: EntityTable<MigrationRecord, "migrationId">;
  legacyBackups!: EntityTable<LegacyBackupRecord, "id">;
  vaultEntries!: EntityTable<VaultEntryRecord, "id">;
  journalEntries!: EntityTable<JournalEntryRecord, "id">;
  intimaRecords!: EntityTable<IntimaRecord, "id">;
  devices!: EntityTable<DeviceRecord, "id">;
  devicePairings!: EntityTable<DevicePairingRecord, "id">;

  constructor(name = RED_DATABASE_NAME) {
    super(name);

    this.version(1).stores({
      meta: "&key, updatedAt",
      settings: "&key, updatedAt, privacyClass",
      events: "&id, name, occurredAt, source",
      tasks: "&id, status, dueAt, projectId, updatedAt, deletedAt",
      calendarEvents: "&id, startsAt, endsAt, categoryId, updatedAt, deletedAt",
      projects: "&id, status, dueAt, updatedAt, deletedAt",
      contacts: "&id, displayName, birthday, group, updatedAt, deletedAt",
      reminders: "&id, triggerAt, completedAt, updatedAt, deletedAt",
      notes: "&id, title, folder, pinned, updatedAt, deletedAt",
      noteBlocks: "&id, noteId, [noteId+position], updatedAt, deletedAt",
      documents: "&id, fileId, projectId, updatedAt, deletedAt",
      fileMetadata: "&id, name, mimeType, sha256, storageKind, updatedAt, deletedAt",
      fileBlobs: "&id, sha256",
      healthMetrics: "&id, kind, measuredAt, [kind+measuredAt], updatedAt, deletedAt",
      workouts: "&id, startedAt, completedAt, planId, updatedAt, deletedAt",
      workoutExercises: "&id, workoutId, [workoutId+position], exerciseId, deletedAt",
      workoutSets: "&id, workoutId, exerciseId, completedAt, [workoutId+position], deletedAt",
      foods: "&id, name, updatedAt, deletedAt",
      meals: "&id, eatenAt, updatedAt, deletedAt",
      mealEntries: "&id, mealId, foodId, updatedAt, deletedAt",
      financeAccounts: "&id, name, kind, currency, updatedAt, deletedAt",
      transactions: "&id, accountId, bookedAt, direction, category, updatedAt, deletedAt",
      budgets: "&id, category, period, updatedAt, deletedAt",
      learningCards: "&id, deckId, dueAt, updatedAt, deletedAt, *tags",
      learningReviews: "&id, cardId, reviewedAt, nextDueAt, deletedAt",
      learningSessions: "&id, subjectId, startedAt, completedAt, deletedAt",
      aiThreads: "&id, updatedAt, deletedAt, *requestedScopes",
      aiMessages: "&id, threadId, createdAt, deletedAt",
      automationRules: "&id, enabled, updatedAt, deletedAt",
      automationRuns: "&id, ruleId, startedAt, status, deletedAt",
      entities: "&id, type, title, updatedAt, deletedAt",
      relations: "&id, fromId, toId, type, [fromId+type], [type+toId], deletedAt",
      operations: "&id, status, entityType, entityId, createdAt, [status+createdAt]",
      syncState: "&key, updatedAt",
      notifications: "&id, type, createdAt, readAt, deletedAt",
      auditEntries: "&id, action, status, createdAt, entityType, entityId",
      migrations: "&migrationId, status, startedAt, completedAt",
      legacyBackups: "&id, migrationId, createdAt, sha256",
      vaultEntries: "&id, service, username, updatedAt, deletedAt",
      journalEntries: "&id, date, updatedAt, deletedAt",
      intimaRecords: "&id, kind, updatedAt, deletedAt",
    });

    /* v2 — das persönliche Geräte-Netzwerk (Master-Auftrag §17).
     * `devices` ist die Liste der eigenen Geräte, `devicePairings` hält einen
     * laufenden Kopplungsversuch samt Code und Ablauf. Beides ist additiv:
     * eine bestehende Datenbank verliert nichts. */
    this.version(2).stores({
      devices: "&id, name, trustState, lastSeenAt, deletedAt",
      devicePairings: "&id, code, status, createdAt, expiresAt",
    });
  }
}
