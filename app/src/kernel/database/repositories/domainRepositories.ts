import { createEntityBase, createEntityId } from "../../core/entity";
import { kernelEventBus } from "../../events/eventBus";
import { announceKernelTablesChanged } from "../changeChannel";
import { getRedDatabase } from "../databaseInstance";
import type { FileMetadataRecord } from "../models/files";
import type { TransactionRecord } from "../models/finance";
import type { HealthMetricRecord, MealRecord, WorkoutRecord } from "../models/health";
import type { NoteRecord } from "../models/knowledge";
import { EntityRepository } from "./EntityRepository";

export class HealthRepository extends EntityRepository<HealthMetricRecord> {
  constructor() {
    super(getRedDatabase().healthMetrics, "healthMetrics");
  }

  listLatest(kind: HealthMetricRecord["kind"], limit = 30): Promise<HealthMetricRecord[]> {
    return this.table.where("kind").equals(kind).reverse().sortBy("measuredAt")
      .then((records) => records.filter((record) => !record.deletedAt).slice(0, limit));
  }

  listForLocalDate(kind: HealthMetricRecord["kind"], date: string): Promise<HealthMetricRecord[]> {
    return this.table.where("kind").equals(kind)
      .filter((record) => !record.deletedAt && record.measuredAt.slice(0, 10) === date)
      .toArray();
  }

  async logMetric(input: Pick<HealthMetricRecord, "kind" | "measuredAt" | "value" | "unit">): Promise<HealthMetricRecord> {
    if (!Number.isFinite(input.value) || input.value <= 0) {
      throw new Error("Der Messwert muss größer als null sein.");
    }
    const record: HealthMetricRecord = {
      ...createEntityBase(createEntityId<string>()),
      ...input,
      privacyClass: "sensitive",
    };
    await this.put(record);
    if (record.kind === "weight") {
      kernelEventBus.emit("weight.logged", {
        metricId: record.id,
        kilograms: record.value,
        measuredAt: record.measuredAt,
      }, "HealthRepository");
    }
    return record;
  }

  async logMeal(input: { title: string; eatenAt: string }): Promise<MealRecord> {
    const title = input.title.trim();
    if (!title) throw new Error("Eine Mahlzeit braucht einen Namen.");
    if (input.eatenAt.length < 10) throw new Error("Die Mahlzeit braucht ein gültiges Datum.");
    const record: MealRecord = {
      ...createEntityBase(createEntityId<string>()),
      title,
      eatenAt: input.eatenAt,
      privacyClass: "sensitive",
    };
    await getRedDatabase().meals.add(record);
    announceKernelTablesChanged(["meals"]);
    kernelEventBus.emit("meal.logged", { mealId: record.id, loggedAt: record.eatenAt }, "HealthRepository");
    return record;
  }

  async startWorkout(input: { title: string; startedAt: string }): Promise<WorkoutRecord> {
    const title = input.title.trim();
    if (!title) throw new Error("Ein Workout braucht einen Namen.");
    if (input.startedAt.length < 10) throw new Error("Das Workout braucht ein gültiges Datum.");
    const record: WorkoutRecord = {
      ...createEntityBase(createEntityId<string>()),
      title,
      startedAt: input.startedAt,
      privacyClass: "sensitive",
    };
    await getRedDatabase().workouts.add(record);
    announceKernelTablesChanged(["workouts"]);
    kernelEventBus.emit("workout.started", { workoutId: record.id, startedAt: record.startedAt }, "HealthRepository");
    return record;
  }
}

export class FinanceRepository extends EntityRepository<TransactionRecord> {
  constructor() {
    super(getRedDatabase().transactions, "transactions");
  }

  listRecent(limit = 50): Promise<TransactionRecord[]> {
    return this.table.orderBy("bookedAt").reverse().limit(limit).toArray();
  }

  async createExpense(input: { amountMajor: number; category: string; note?: string; bookedAt: string }): Promise<TransactionRecord> {
    if (!Number.isFinite(input.amountMajor) || input.amountMajor <= 0) {
      throw new Error("Der Betrag muss größer als null sein.");
    }
    const record: TransactionRecord = {
      ...createEntityBase(createEntityId<string>()),
      amountMinor: Math.round(input.amountMajor * 100),
      currency: "CHF",
      direction: "expense",
      category: input.category.trim() || "Sonstiges",
      bookedAt: input.bookedAt,
      note: input.note?.trim() || undefined,
      source: "quickCapture",
      privacyClass: "sensitive",
    };
    return this.put(record);
  }
}

export class KnowledgeRepository extends EntityRepository<NoteRecord> {
  constructor() {
    super(getRedDatabase().notes, "notes");
  }

  listRecentlyUpdated(limit = 30): Promise<NoteRecord[]> {
    return this.table.orderBy("updatedAt").reverse().filter((note) => !note.deletedAt).limit(limit).toArray();
  }

  async createNote(input: { title: string; content: string }): Promise<NoteRecord> {
    const title = input.title.trim();
    if (!title) throw new Error("Eine Notiz braucht einen Titel.");
    const database = getRedDatabase();
    const now = new Date().toISOString();
    const note: NoteRecord = {
      ...createEntityBase(createEntityId<string>(), now),
      title,
      folder: "inbox",
      pinned: false,
      template: false,
      privacyClass: "normal",
    };
    await database.transaction("rw", [database.notes, database.noteBlocks], async () => {
      await database.notes.put(note);
      await database.noteBlocks.put({
        ...createEntityBase(createEntityId<string>(), now),
        noteId: note.id,
        position: 0,
        kind: "markdown",
        content: input.content,
        privacyClass: "normal",
      });
    });
    announceKernelTablesChanged(["notes", "noteBlocks"]);
    return note;
  }
}

export class FileRepository extends EntityRepository<FileMetadataRecord> {
  constructor() {
    super(getRedDatabase().fileMetadata, "fileMetadata");
  }

  listRecent(limit = 50): Promise<FileMetadataRecord[]> {
    return this.table.orderBy("updatedAt").reverse().filter((file) => !file.deletedAt).limit(limit).toArray();
  }
}
