import { z } from "zod";
import { createEntityBase } from "../core/entity";
import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import { AiError, PermissionError } from "../errors/KernelError";
import type { DataScope } from "../privacy/privacy";
import { PermissionService } from "../permissions/PermissionService";

export interface AiRequest {
  purpose: string;
  requestedScopes: DataScope[];
  payload: unknown;
  providerPreference?: "local" | "cloud";
}
export interface AiAction { type: string; label: string; payload: unknown; }
export interface AiResponse { text: string; provider: "local" | "cloud"; proposedActions?: AiAction[]; }
export interface AiProvider { id: string; kind: "local" | "cloud"; request(input: AiRequest): Promise<AiResponse>; }

const requestSchema = z.object({
  purpose: z.string().min(3).max(240),
  requestedScopes: z.array(z.string()).max(20),
  payload: z.unknown(),
  providerPreference: z.enum(["local", "cloud"]).optional(),
});

export class AiGateway {
  private readonly providers = new Map<string, AiProvider>();
  private readonly database: RedDatabase;
  private readonly permissions: PermissionService;
  constructor(
    database: RedDatabase = getRedDatabase(),
    permissions = new PermissionService(database),
  ) { this.database = database; this.permissions = permissions; }

  registerProvider(provider: AiProvider): () => void {
    this.providers.set(provider.id, provider);
    return () => this.providers.delete(provider.id);
  }

  async requestAi(input: AiRequest): Promise<AiResponse> {
    const parsed = requestSchema.safeParse(input);
    if (!parsed.success) throw new AiError("KI-Anfrage ist ungültig.", { issues: parsed.error.issues });
    await this.permissions.assertAiRead(input.requestedScopes);
    const providers = [...this.providers.values()];
    const provider = providers.find((item) => item.kind === input.providerPreference)
      ?? providers.find((item) => item.kind === "local")
      ?? providers[0];
    if (!provider) throw new AiError("Kein KI-Provider ist eingerichtet. Lokale Insights bleiben verfügbar.");
    if (provider.kind === "cloud" && input.requestedScopes.some((scope) => scope.endsWith(".write"))) {
      throw new PermissionError("Cloud-KI darf keine Änderung ohne bestätigten Aktionsplan schreiben.");
    }
    return provider.request(input);
  }

  async recordConfirmedWrite(action: AiAction, entityType?: string, entityId?: string): Promise<void> {
    await this.database.auditEntries.add({
      ...createEntityBase("audit"), action: "ai.write", actor: "ai", status: "completed", entityType, entityId,
      details: { actionType: action.type, confirmedByUser: true },
    });
  }
}
