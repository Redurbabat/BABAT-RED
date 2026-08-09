export type Brand<TValue, TBrand extends string> = TValue & {
  readonly __brand: TBrand;
};

export type EntityId = Brand<string, "EntityId">;
export type TaskId = Brand<string, "TaskId">;
export type CalendarEventId = Brand<string, "CalendarEventId">;
export type ProjectId = Brand<string, "ProjectId">;
export type NoteId = Brand<string, "NoteId">;
export type FileId = Brand<string, "FileId">;

export interface EntityBase<TId extends string = string> {
  id: TId;
  createdAt: string;
  updatedAt: string;
  revision: number;
  deletedAt?: string;
}

export function createEntityId<TId extends string = EntityId>(): TId {
  if (typeof crypto === "undefined" || typeof crypto.randomUUID !== "function") {
    throw new Error("Sichere UUID-Erzeugung ist auf diesem Gerät nicht verfügbar.");
  }
  return crypto.randomUUID() as TId;
}

export function createEntityBase<TId extends string = EntityId>(
  id: TId = createEntityId<TId>(),
  now = new Date().toISOString(),
): EntityBase<TId> {
  return {
    id,
    createdAt: now,
    updatedAt: now,
    revision: 1,
  };
}

export function nextEntityRevision<T extends EntityBase>(
  entity: T,
  now = new Date().toISOString(),
): Pick<EntityBase, "updatedAt" | "revision"> {
  return {
    updatedAt: now,
    revision: entity.revision + 1,
  };
}
