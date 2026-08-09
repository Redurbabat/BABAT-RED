import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import { PermissionError } from "../errors/KernelError";
import { isNeverAiScope, type DataScope } from "../privacy/privacy";

export type PermissionDecision = "allow" | "ask" | "deny";

export class PermissionService {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }

  async decision(scope: DataScope): Promise<PermissionDecision> {
    if (isNeverAiScope(scope)) return "deny";
    const record = await this.database.settings.get(`permission.ai.${scope}`);
    return record?.value === "allow" || record?.value === "deny" ? record.value : "ask";
  }

  async assertAiRead(scopes: DataScope[]): Promise<void> {
    for (const scope of scopes) {
      const decision = await this.decision(scope);
      if (decision !== "allow") throw new PermissionError(`KI-Zugriff auf ${scope} ist nicht freigegeben.`, { scope, decision });
    }
  }
}
