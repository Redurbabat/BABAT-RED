import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import { createEntityId } from "../core/entity";

export interface LocalIdentity { deviceId: string; deviceName: string; createdAt: string; }
export class IdentityService {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }
  async getOrCreate(): Promise<LocalIdentity> {
    const existing = await this.database.meta.get("identity.local");
    if (existing?.value && typeof existing.value === "object") return existing.value as LocalIdentity;
    const identity: LocalIdentity = { deviceId: createEntityId(), deviceName: navigator.userAgent.includes("iPhone") ? "iPhone" : "Dieses Gerät", createdAt: new Date().toISOString() };
    await this.database.meta.put({ key: "identity.local", value: identity, updatedAt: identity.createdAt });
    return identity;
  }
}
