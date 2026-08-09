import { createEntityBase } from "../core/entity";
import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import type { GraphEntityRecord, GraphRelationRecord } from "../database/models/knowledge";

export class PersonalGraphRepository {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }
  async connect(fromId: string, type: string, toId: string): Promise<GraphRelationRecord> {
    const existing = await this.database.relations.where("[fromId+type]").equals([fromId, type]).filter((item) => item.toId === toId && !item.deletedAt).first();
    if (existing) return existing;
    const relation: GraphRelationRecord = { ...createEntityBase(), fromId, type, toId };
    await this.database.relations.add(relation); return relation;
  }
  async neighbours(entityId: string): Promise<{ entity: GraphEntityRecord; relation: GraphRelationRecord }[]> {
    const relations = await this.database.relations.filter((item) => !item.deletedAt && (item.fromId === entityId || item.toId === entityId)).toArray();
    const ids = relations.map((item) => item.fromId === entityId ? item.toId : item.fromId);
    const entities = await this.database.entities.bulkGet(ids);
    return relations.flatMap((relation, index) => entities[index] ? [{ entity: entities[index]!, relation }] : []);
  }
}
