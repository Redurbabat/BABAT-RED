import { z } from "zod";
import { createEntityBase, createEntityId, type TaskId } from "../../core/entity";
import { kernelEventBus } from "../../events/eventBus";
import { getRedDatabase } from "../databaseInstance";
import type { TaskPriority, TaskRecord } from "../models/productivity";
import { EntityRepository } from "./EntityRepository";

const newTaskSchema = z.object({
  title: z.string().trim().min(1).max(240),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  dueAt: z.string().optional(),
  projectId: z.string().optional(),
});

export type NewTask = z.input<typeof newTaskSchema>;

export interface TaskRepositoryApi {
  get(id: TaskId | string): Promise<TaskRecord | undefined>;
  listOpen(): Promise<TaskRecord[]>;
  create(input: NewTask): Promise<TaskRecord>;
  update(id: TaskId | string, patch: { title?: string; priority?: TaskPriority; dueAt?: string }): Promise<void>;
  complete(id: TaskId | string): Promise<void>;
  softDelete(id: TaskId | string): Promise<void>;
}

export class TaskRepository extends EntityRepository<TaskRecord> implements TaskRepositoryApi {
  constructor() {
    super(getRedDatabase().tasks, "tasks");
  }

  listOpen(): Promise<TaskRecord[]> {
    return this.table
      .where("status")
      .anyOf(["open", "inProgress"])
      .filter((task) => !task.deletedAt)
      .sortBy("dueAt");
  }

  async create(input: NewTask): Promise<TaskRecord> {
    const value = newTaskSchema.parse(input);
    const id = createEntityId<TaskId>();
    const record: TaskRecord = {
      ...createEntityBase(id),
      title: value.title,
      priority: value.priority,
      dueAt: value.dueAt,
      projectId: value.projectId,
      status: "open",
      source: "quickCapture",
      privacyClass: "normal",
    };
    await this.put(record);
    kernelEventBus.emit("task.created", { taskId: record.id, title: record.title }, "TaskRepository");
    return record;
  }

  async complete(id: TaskId | string): Promise<void> {
    const completedAt = new Date().toISOString();
    await super.update(id, { status: "completed", completedAt });
    kernelEventBus.emit("task.completed", { taskId: id, completedAt }, "TaskRepository");
  }
}
