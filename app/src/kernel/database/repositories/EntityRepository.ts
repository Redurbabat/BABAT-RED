import type { EntityTable, Table } from "dexie";
import type { EntityBase } from "../../core/entity";
import { nextEntityRevision } from "../../core/entity";
import { announceKernelTablesChanged } from "../changeChannel";

export class EntityRepository<TRecord extends EntityBase> {
  protected readonly table: Table<TRecord, string, TRecord>;
  private readonly tableName: string;

  constructor(
    table: EntityTable<TRecord, "id">,
    tableName: string,
  ) {
    // Dexie EntityTable makes `id` optional only for inserts. RED creates every
    // ID centrally before `put`, so repositories expose the stricter table view.
    this.table = table as unknown as Table<TRecord, string, TRecord>;
    this.tableName = tableName;
  }

  get(id: string): Promise<TRecord | undefined> {
    return this.table.get(id);
  }

  listActive(): Promise<TRecord[]> {
    return this.table.filter((record) => !record.deletedAt).toArray();
  }

  async put(record: TRecord): Promise<TRecord> {
    await this.table.put(record);
    announceKernelTablesChanged([this.tableName]);
    return record;
  }

  async update(id: string, patch: Partial<Omit<TRecord, keyof EntityBase>>): Promise<void> {
    const current = await this.table.get(id);
    if (!current || current.deletedAt) return;
    await this.table.put({
      ...current,
      ...patch,
      ...nextEntityRevision(current),
    });
    announceKernelTablesChanged([this.tableName]);
  }

  async softDelete(id: string): Promise<void> {
    const current = await this.table.get(id);
    if (!current || current.deletedAt) return;
    const now = new Date().toISOString();
    await this.table.put({
      ...current,
      deletedAt: now,
      updatedAt: now,
      revision: current.revision + 1,
    });
    announceKernelTablesChanged([this.tableName]);
  }
}
