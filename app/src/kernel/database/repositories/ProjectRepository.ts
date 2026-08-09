import { createEntityBase, createEntityId, type ProjectId } from "../../core/entity";
import { kernelEventBus } from "../../events/eventBus";
import { getRedDatabase } from "../databaseInstance";
import type { ProjectRecord } from "../models/productivity";
import { EntityRepository } from "./EntityRepository";

export class ProjectRepository extends EntityRepository<ProjectRecord> {
  constructor() {
    super(getRedDatabase().projects, "projects");
  }

  listActive(limit = 30): Promise<ProjectRecord[]> {
    return this.table
      .where("status")
      .anyOf(["active", "paused"])
      .filter((project) => !project.deletedAt)
      .limit(limit)
      .toArray();
  }

  async create(title: string): Promise<ProjectRecord> {
    const normalized = title.trim();
    if (!normalized) throw new Error("Ein Projekt braucht einen Namen.");
    const project: ProjectRecord = {
      ...createEntityBase(createEntityId<ProjectId>()),
      title: normalized,
      status: "active",
      progress: 0,
      privacyClass: "normal",
    };
    await this.put(project);
    kernelEventBus.emit("project.created", { projectId: project.id, title: project.title }, "ProjectRepository");
    return project;
  }
}
