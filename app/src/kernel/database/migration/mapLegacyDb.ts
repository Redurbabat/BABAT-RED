import type { DB } from "../../../database/schema";
import type { DocumentRecord, FileMetadataRecord } from "../models/files";
import type { BudgetRecord, FinanceAccountRecord, TransactionRecord } from "../models/finance";
import type { HealthMetricRecord, WorkoutExerciseRecord, WorkoutRecord, WorkoutSetRecord } from "../models/health";
import type { GraphEntityRecord, LearningCardRecord, LearningSessionRecord, NoteBlockRecord, NoteRecord } from "../models/knowledge";
import type { AiMessageRecord, AiThreadRecord, AutomationRuleRecord, IntimaRecord, JournalEntryRecord, SettingsRecord, VaultEntryRecord } from "../models/platform";
import type { CalendarEventRecord, ContactRecord, ProjectRecord, ReminderRecord, TaskRecord } from "../models/productivity";

export interface LegacyMappedData {
  settings: SettingsRecord[];
  tasks: TaskRecord[];
  calendarEvents: CalendarEventRecord[];
  projects: ProjectRecord[];
  contacts: ContactRecord[];
  reminders: ReminderRecord[];
  notes: NoteRecord[];
  noteBlocks: NoteBlockRecord[];
  documents: DocumentRecord[];
  fileMetadata: FileMetadataRecord[];
  healthMetrics: HealthMetricRecord[];
  workouts: WorkoutRecord[];
  workoutExercises: WorkoutExerciseRecord[];
  workoutSets: WorkoutSetRecord[];
  financeAccounts: FinanceAccountRecord[];
  transactions: TransactionRecord[];
  budgets: BudgetRecord[];
  learningCards: LearningCardRecord[];
  learningSessions: LearningSessionRecord[];
  aiThreads: AiThreadRecord[];
  aiMessages: AiMessageRecord[];
  automationRules: AutomationRuleRecord[];
  entities: GraphEntityRecord[];
  vaultEntries: VaultEntryRecord[];
  journalEntries: JournalEntryRecord[];
  intimaRecords: IntimaRecord[];
}

export type LegacyMappedTable = keyof LegacyMappedData;

export const LEGACY_MAPPED_TABLES: LegacyMappedTable[] = [
  "settings",
  "tasks",
  "calendarEvents",
  "projects",
  "contacts",
  "reminders",
  "notes",
  "noteBlocks",
  "documents",
  "fileMetadata",
  "healthMetrics",
  "workouts",
  "workoutExercises",
  "workoutSets",
  "financeAccounts",
  "transactions",
  "budgets",
  "learningCards",
  "learningSessions",
  "aiThreads",
  "aiMessages",
  "automationRules",
  "entities",
  "vaultEntries",
  "journalEntries",
  "intimaRecords",
];

function legacyId(scope: string, id: unknown, index = 0): string {
  const value = typeof id === "string" && id.trim() ? id.trim() : String(index);
  return `legacy:${scope}:${value}`;
}

function safeIso(value: unknown, fallback: string): string {
  if (typeof value !== "string" && typeof value !== "number") return fallback;
  if (typeof value === "string" && !value.trim()) return fallback;
  const timestamp = typeof value === "number" ? value : Date.parse(value);
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : fallback;
}

function base(id: string, createdAt: string, updatedAt = createdAt) {
  return { id, createdAt, updatedAt, revision: 1 };
}

function localDateTime(date: string, time: string): string {
  if (!date) return "";
  return time ? `${date}T${time.length === 5 ? `${time}:00` : time}` : date;
}

function taskPriority(value: string): TaskRecord["priority"] {
  if (value === "hoch") return "high";
  if (value === "niedrig") return "low";
  return "medium";
}

export function mapLegacyDb(legacy: DB, now = new Date().toISOString()): LegacyMappedData {
  const tasks: TaskRecord[] = [
    ...legacy.todos.map((item, index) => ({
      ...base(legacyId("todo", item.id, index), now),
      title: item.text,
      status: item.done ? "completed" as const : "open" as const,
      priority: taskPriority(item.prio),
      completedAt: item.done ? now : undefined,
      source: "legacyTodo" as const,
      legacyId: item.id,
      privacyClass: "normal" as const,
    })),
    ...legacy.hausaufgaben.map((item, index) => ({
      ...base(legacyId("homework", item.id, index), now),
      title: item.titel,
      status: item.done ? "completed" as const : "open" as const,
      priority: "medium" as const,
      dueAt: item.faellig || undefined,
      completedAt: item.done ? now : undefined,
      source: "legacyHomework" as const,
      legacyId: item.id,
      privacyClass: "normal" as const,
    })),
  ];

  const calendarEvents: CalendarEventRecord[] = legacy.kalender.map((item, index) => {
    const startsAt = localDateTime(item.date, item.time);
    const endsAt = localDateTime(item.endDate || item.date, item.endTime);
    return {
      ...base(legacyId("calendar", item.id, index), safeIso(startsAt, now)),
      title: item.title,
      startsAt,
      endsAt: endsAt || undefined,
      allDay: !item.time,
      location: item.ort || undefined,
      notes: item.note || undefined,
      recurrence: item.recur === "none" ? undefined : item.recur,
      categoryId: item.catId || undefined,
      completedAt: item.erledigt ? now : undefined,
      legacyId: item.id,
      privacyClass: "normal",
    };
  });

  const projects: ProjectRecord[] = [
    ...legacy.baustellen.map((item, index) => ({
      ...base(legacyId("construction-project", item.id, index), now),
      title: item.name,
      status: "active" as const,
      progress: 0,
      legacyId: item.id,
      privacyClass: "normal" as const,
    })),
    ...legacy.ziele.map((item, index) => ({
      ...base(legacyId("goal-project", item.id, index), safeIso(item.date, now)),
      title: item.txt,
      status: item.archiviert ? "archived" as const : item.done ? "completed" as const : "active" as const,
      progress: Math.max(0, Math.min(100, item.pct)),
      dueAt: item.frist ?? undefined,
      legacyId: item.id,
      privacyClass: "normal" as const,
    })),
  ];

  const contacts: ContactRecord[] = legacy.kontakte.map((item, index) => ({
    ...base(legacyId("contact", item.id, index), now),
    displayName: item.name,
    phone: item.tel || undefined,
    email: item.email || undefined,
    birthday: item.geb || undefined,
    group: item.gruppe || undefined,
    notes: item.notiz || undefined,
    legacyId: item.id,
    privacyClass: "normal",
  }));

  const reminders: ReminderRecord[] = legacy.erinnerungen.map((item, index) => ({
    ...base(legacyId("reminder", item.id, index), now),
    title: item.text,
    triggerAt: safeIso(item.zeit, now),
    recurrence: item.repeat === "einmal" ? "once" : item.repeat === "taeglich" ? "daily" : "weekly",
    completedAt: item.erledigt ? now : undefined,
    legacyId: item.id,
    privacyClass: "normal",
  }));

  const legacyNotes = legacy.redOs?.notizen ?? [];
  const notes: NoteRecord[] = legacyNotes.map((item, index) => ({
    ...base(legacyId("note", item.id, index), safeIso(item.erstellt, now), safeIso(item.geaendert, now)),
    title: item.titel,
    folder: item.ordner,
    pinned: item.favorit,
    template: item.vorlage,
    legacyId: item.id,
    privacyClass: "normal",
  }));
  const noteBlocks: NoteBlockRecord[] = legacyNotes.map((item, index) => ({
    ...base(legacyId("note-block", item.id, index), safeIso(item.erstellt, now), safeIso(item.geaendert, now)),
    noteId: legacyId("note", item.id, index),
    position: 0,
    kind: "markdown",
    content: item.inhalt,
    privacyClass: "normal",
  }));

  const fileMetadata: FileMetadataRecord[] = (legacy.dokumente ?? []).map((item, index) => ({
    ...base(legacyId("file", item.id, index), safeIso(item.datum, now)),
    name: item.name,
    mimeType: item.mime,
    size: item.size,
    storageKind: "indexedDb",
    storageRef: item.id,
    tags: [...item.tags],
    notes: item.notiz || undefined,
    legacyId: item.id,
    privacyClass: "sensitive",
  }));
  const documents: DocumentRecord[] = fileMetadata.map((file) => ({
    ...base(legacyId("document", file.legacyId ?? file.id), file.createdAt, file.updatedAt),
    fileId: file.id,
    title: file.name,
    documentType: file.mimeType,
    privacyClass: "sensitive",
  }));

  const healthMetrics: HealthMetricRecord[] = [
    ...legacy.gesundheit.gewicht.map((item, index) => ({
      ...base(legacyId("weight", item.id, index), safeIso(item.date, now)),
      kind: "weight" as const,
      measuredAt: item.date,
      value: item.kg,
      unit: "kg",
      legacyId: item.id,
      privacyClass: "sensitive" as const,
    })),
    ...legacy.gesundheit.wasser.map((item, index) => ({
      ...base(legacyId("water", item.date, index), safeIso(item.date, now)),
      kind: "water" as const,
      measuredAt: item.date,
      value: item.ml,
      unit: "ml",
      legacyId: item.date,
      privacyClass: "sensitive" as const,
    })),
    ...legacy.gesundheit.schlaf.map((item, index) => ({
      ...base(legacyId("sleep", item.id, index), safeIso(item.date, now)),
      kind: "sleep" as const,
      measuredAt: item.date,
      value: item.qual,
      unit: "quality",
      metadata: { ein: item.ein, auf: item.auf, einH: item.einH, einM: item.einM, aufH: item.aufH, aufM: item.aufM },
      legacyId: item.id,
      privacyClass: "sensitive" as const,
    })),
    ...legacy.gesundheit.blutdruck.map((item, index) => ({
      ...base(legacyId("blood-pressure", item.id, index), safeIso(item.date, now)),
      kind: "bloodPressure" as const,
      measuredAt: item.date,
      value: item.sys,
      secondaryValue: item.dia,
      unit: "mmHg",
      metadata: { pulse: item.puls },
      legacyId: item.id,
      privacyClass: "sensitive" as const,
    })),
    ...(legacy.gesundheit.schritte ?? []).map((item, index) => ({
      ...base(legacyId("steps", item.date, index), safeIso(item.date, now)),
      kind: "steps" as const,
      measuredAt: item.date,
      value: item.n,
      unit: "steps",
      legacyId: item.date,
      privacyClass: "sensitive" as const,
    })),
  ];

  const gymLogs = legacy.redOs?.gym?.logs ?? [];
  const workoutKeys = [...new Set(gymLogs.map((log) => log.sessionId || log.datum))];
  const workouts: WorkoutRecord[] = workoutKeys.map((key) => {
    const first = gymLogs.find((log) => (log.sessionId || log.datum) === key)!;
    return {
      ...base(legacyId("workout", key), safeIso(first.datum, now)),
      title: first.planId ? `Training ${first.planId}` : "Training",
      startedAt: first.datum,
      completedAt: first.datum,
      planId: first.planId,
      legacySessionId: first.sessionId,
      privacyClass: "sensitive",
    };
  });
  const workoutSets: WorkoutSetRecord[] = gymLogs.map((item, index) => ({
    ...base(legacyId("workout-set", item.id, index), safeIso(item.datum, now)),
    workoutId: legacyId("workout", item.sessionId || item.datum),
    exerciseId: item.uebungId,
    position: index,
    weightKg: item.gewicht,
    repetitions: item.wdh,
    completedAt: item.datum,
    legacyId: item.id,
  }));
  const exercisePairs = [...new Map(workoutSets.map((set) => [`${set.workoutId}:${set.exerciseId}`, set])).values()];
  const workoutExercises: WorkoutExerciseRecord[] = exercisePairs.map((set, index) => ({
    ...base(legacyId("workout-exercise", `${set.workoutId}:${set.exerciseId}`), set.createdAt),
    workoutId: set.workoutId,
    exerciseId: set.exerciseId,
    position: index,
  }));

  const financeAccounts: FinanceAccountRecord[] = (legacy.finanzen.konten ?? []).map((item, index) => ({
    ...base(legacyId("finance-account", item.id, index), now),
    name: item.name,
    kind: item.typ,
    currency: item.waehrung,
    openingBalanceMinor: Math.round(item.startsaldo * 100),
    legacyOpeningBalanceMajor: item.startsaldo,
    archivedAt: item.archiviert ? now : undefined,
    legacyId: item.id,
    privacyClass: "sensitive",
  }));
  const transactions: TransactionRecord[] = legacy.finanzen.eintraege.map((item, index) => ({
    ...base(legacyId("transaction", item.id, index), safeIso(item.date, now)),
    accountId: item.kontoId ? legacyId("finance-account", item.kontoId) : undefined,
    amountMinor: Math.round(item.betrag * 100),
    legacyAmountMajor: item.betrag,
    currency: "CHF",
    direction: item.typ === "ein" ? "income" : "expense",
    category: item.kat,
    bookedAt: item.date,
    note: item.note || undefined,
    source: item.quelle || undefined,
    legacyId: item.id,
    privacyClass: "sensitive",
  }));
  const budgets: BudgetRecord[] = legacy.finanzen.budget > 0 ? [{
    ...base("legacy:budget:monthly", now),
    title: "Monatsbudget",
    limitMinor: Math.round(legacy.finanzen.budget * 100),
    currency: "CHF",
    period: "month",
    legacyId: "finanzen.budget",
    privacyClass: "sensitive",
  }] : [];

  const learningCards: LearningCardRecord[] = legacy.flashcards.map((item, index) => ({
    ...base(legacyId("learning-card", item.id, index), now),
    deckId: item.fachId || undefined,
    front: item.front,
    back: item.back,
    tags: [...(item.tags ?? [])],
    dueAt: item.fsrsFaellig || item.srsFaellig,
    legacyId: item.id,
    privacyClass: "normal",
  }));
  const learningSessions: LearningSessionRecord[] = (legacy.redOs?.quizVerlauf ?? []).map((item, index) => ({
    ...base(legacyId("learning-session", item.id, index), safeIso(item.datum, now)),
    subjectId: item.fachId || undefined,
    startedAt: item.datum,
    completedAt: item.datum,
    correct: item.richtig,
    total: item.gesamt,
    legacyId: item.id,
  }));

  const aiThreads: AiThreadRecord[] = (legacy.redOs?.chats ?? []).map((chat, index) => ({
    ...base(legacyId("ai-thread", chat.agentId, index), now),
    title: `Chat mit ${chat.agentId}`,
    provider: "local",
    requestedScopes: [],
    privacyClass: "sensitive",
  }));
  const aiMessages: AiMessageRecord[] = (legacy.redOs?.chats ?? []).flatMap((chat, chatIndex) =>
    chat.nachrichten.map((message, messageIndex) => ({
      ...base(legacyId("ai-message", `${chat.agentId}:${messageIndex}`, chatIndex), safeIso(message.zeit, now)),
      threadId: legacyId("ai-thread", chat.agentId, chatIndex),
      role: message.rolle === "agent" ? "assistant" as const : "user" as const,
      content: message.text,
      privacyClass: "sensitive" as const,
    })),
  );
  const automationRules: AutomationRuleRecord[] = (legacy.redOs?.automationRegeln ?? []).map((item, index) => ({
    ...base(legacyId("automation-rule", item.id, index), safeIso(item.erstellt, now)),
    title: `${item.wennEvent} → ${item.dannAktion}`,
    trigger: { type: "event", event: item.wennEvent },
    conditions: [],
    actions: [{ type: "legacy", action: item.dannAktion }],
    enabled: item.aktiv,
    requiresConfirmation: true,
    legacyId: item.id,
  }));

  const settings: SettingsRecord[] = [{
    key: "legacy.settings",
    value: legacy.settings,
    updatedAt: now,
    privacyClass: "sensitive",
  }, {
    key: "profile",
    value: legacy.profil,
    updatedAt: now,
    privacyClass: "normal",
  }, {
    key: "theme",
    value: legacy.theme,
    updatedAt: now,
    privacyClass: "normal",
  }];

  const vaultEntries: VaultEntryRecord[] = legacy.passwoerter.map((item, index) => ({
    ...base(legacyId("vault", item.id, index), now),
    service: item.srv,
    username: item.usr,
    encryptedSecret: item.secret,
    note: item.note || undefined,
    legacyId: item.id,
    privacyClass: "neverAi",
  }));
  const journalEntries: JournalEntryRecord[] = legacy.tagebuch.map((item, index) => ({
    ...base(legacyId("journal", item.id, index), safeIso(item.date, now)),
    date: item.date,
    mood: item.mood || undefined,
    localContent: item.text,
    gratitude: item.dank || undefined,
    legacyId: item.id,
    privacyClass: "neverAi",
  }));
  const intima = legacy.redOs?.intima;
  const intimaRecords: IntimaRecord[] = intima ? [{
    ...base("legacy:intima:settings", now),
    kind: "settings",
    payload: { bestaetigt: intima.bestaetigt, gelesen: intima.gelesen, xp: intima.xp, quiz: intima.quiz },
    legacyId: "settings",
    privacyClass: "neverAi",
  }, ...(intima.reflexionen ?? []).map((item, index) => ({
    ...base(legacyId("intima-reflection", item.id, index), safeIso(item.datum, now)),
    kind: "reflection" as const,
    payload: item,
    legacyId: item.id,
    privacyClass: "neverAi" as const,
  }))] : [];

  const entities: GraphEntityRecord[] = [
    ...projects.map((project) => ({ ...project, type: "project", metadata: { legacyId: project.legacyId }, title: project.title })),
    ...tasks.map((task) => ({ ...task, type: "task", metadata: { status: task.status, legacyId: task.legacyId }, title: task.title })),
    ...notes.map((note) => ({ ...note, type: "note", metadata: { folder: note.folder, legacyId: note.legacyId }, title: note.title })),
    ...fileMetadata.map((file) => ({ ...file, type: "file", metadata: { mimeType: file.mimeType, legacyId: file.legacyId }, title: file.name })),
  ].map((entity) => ({
    id: `graph:${entity.id}`,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
    revision: entity.revision,
    type: entity.type,
    title: entity.title,
    metadata: entity.metadata,
    privacyClass: entity.privacyClass,
  }));

  return {
    settings,
    tasks,
    calendarEvents,
    projects,
    contacts,
    reminders,
    notes,
    noteBlocks,
    documents,
    fileMetadata,
    healthMetrics,
    workouts,
    workoutExercises,
    workoutSets,
    financeAccounts,
    transactions,
    budgets,
    learningCards,
    learningSessions,
    aiThreads,
    aiMessages,
    automationRules,
    entities,
    vaultEntries,
    journalEntries,
    intimaRecords,
  };
}

export function mappedCounts(data: LegacyMappedData): Record<string, number> {
  return Object.fromEntries(LEGACY_MAPPED_TABLES.map((table) => [table, data[table].length]));
}
