import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import type { AutomationRuleRecord } from "../database/models/platform";
import { kernelEventBus } from "../events/eventBus";
import type { AnyKernelEvent } from "../events/eventMap";
import { NotificationService } from "../notifications/NotificationService";
import { TaskRepository } from "../database/repositories/TaskRepository";
import { createEntityBase } from "../core/entity";

export interface AutomationProposal { ruleId: string; ruleTitle: string; actions: Array<Record<string, unknown>>; eventId: string; }

export class AutomationEngine {
  private unsubscribe?: () => void;
  private readonly database: RedDatabase;
  private readonly notifications: NotificationService;
  constructor(database: RedDatabase = getRedDatabase()) {
    this.database = database;
    this.notifications = new NotificationService(database);
  }
  start(): void { this.unsubscribe ??= kernelEventBus.subscribeAll((event) => void this.process(event)); }
  stop(): void { this.unsubscribe?.(); this.unsubscribe = undefined; }

  private async process(event: AnyKernelEvent): Promise<void> {
    const rules = await this.database.automationRules.filter((rule) => rule.enabled && !rule.deletedAt).toArray();
    for (const rule of rules.filter((item) => item.trigger.type === "event" && item.trigger.eventName === event.name)) {
      if (rule.requiresConfirmation || rule.actions.some((action) => action.type === "aiDraft" || action.type === "updateEntity")) {
        const proposal: AutomationProposal = { ruleId: rule.id, ruleTitle: rule.title, actions: rule.actions, eventId: event.id };
        await this.database.meta.put({ key: `automation.proposal.${rule.id}.${event.id}`, value: proposal, updatedAt: new Date().toISOString() });
        await this.notifications.create({ type: "aiSuggestion", title: rule.title, message: "Automationsvorschlag wartet auf deine Bestätigung.", route: "/ai" });
      } else await this.execute(rule, event);
    }
  }

  async executeConfirmed(proposal: AutomationProposal): Promise<void> {
    const rule = await this.database.automationRules.get(proposal.ruleId);
    if (!rule) return;
    await this.execute(rule, { id: proposal.eventId } as AnyKernelEvent);
  }

  private async execute(rule: AutomationRuleRecord, _event: AnyKernelEvent): Promise<void> {
    const run = { ...createEntityBase("automation-run"), ruleId: rule.id, startedAt: new Date().toISOString(), status: "running" as const };
    await this.database.automationRuns.add(run);
    try {
      for (const action of rule.actions) {
        if (action.type === "createTask" && typeof action.title === "string") await new TaskRepository().create({ title: action.title });
        if (action.type === "notification" && typeof action.title === "string") await this.notifications.create({ type: "reminder", title: action.title, message: typeof action.message === "string" ? action.message : undefined });
      }
      await this.database.automationRuns.update(run.id, { status: "completed", completedAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    } catch (error) {
      await this.database.automationRuns.update(run.id, { status: "failed", completedAt: new Date().toISOString(), errorCode: error instanceof Error ? error.name : "Unknown", updatedAt: new Date().toISOString() });
    }
  }
}
