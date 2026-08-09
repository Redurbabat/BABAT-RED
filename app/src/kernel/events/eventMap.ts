export interface KernelEventEnvelope<TPayload> {
  id: string;
  occurredAt: string;
  source: string;
  payload: TPayload;
}

export interface KernelEventMap {
  "workout.started": { workoutId: string; startedAt: string };
  "workout.completed": { workoutId: string; completedAt: string };
  "task.created": { taskId: string; title: string };
  "task.completed": { taskId: string; completedAt: string };
  "event.created": { eventId: string; startsAt: string };
  "meal.logged": { mealId: string; loggedAt: string };
  "weight.logged": { metricId: string; kilograms: number; measuredAt: string };
  "document.added": { documentId: string; name: string };
  "project.created": { projectId: string; title: string };
  "learning.session.completed": { sessionId: string; completedAt: string };
  "budget.threshold.reached": { budgetId: string; ratio: number };
  "reminder.triggered": { reminderId: string; triggeredAt: string };
  "kernel.migration.completed": { migrationId: string; completedAt: string };
  "kernel.migration.failed": { migrationId: string; message: string };
  "kernel.storage.changed": { tables: string[]; origin: string };
}

export type KernelEventName = keyof KernelEventMap;
export type AnyKernelEvent = {
  [TName in KernelEventName]: KernelEventEnvelope<KernelEventMap[TName]> & {
    name: TName;
  };
}[KernelEventName];
