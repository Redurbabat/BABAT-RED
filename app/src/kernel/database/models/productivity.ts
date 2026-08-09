import type { EntityBase } from "../../core/entity";
import type { PrivacyClass } from "../../privacy/privacy";

export type TaskStatus = "open" | "inProgress" | "completed" | "cancelled";
export type TaskPriority = "low" | "medium" | "high";

export interface TaskRecord extends EntityBase {
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueAt?: string;
  completedAt?: string;
  projectId?: string;
  source: "quickCapture" | "legacyTodo" | "legacyHomework" | "system";
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface CalendarEventRecord extends EntityBase {
  title: string;
  startsAt: string;
  endsAt?: string;
  allDay: boolean;
  location?: string;
  notes?: string;
  recurrence?: string;
  categoryId?: string;
  completedAt?: string;
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface ProjectRecord extends EntityBase {
  title: string;
  status: "active" | "paused" | "completed" | "archived";
  progress: number;
  dueAt?: string;
  nextAction?: string;
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface ContactRecord extends EntityBase {
  displayName: string;
  phone?: string;
  email?: string;
  birthday?: string;
  group?: string;
  notes?: string;
  legacyId?: string;
  privacyClass: PrivacyClass;
}

export interface ReminderRecord extends EntityBase {
  title: string;
  triggerAt: string;
  recurrence: "once" | "daily" | "weekly";
  completedAt?: string;
  legacyId?: string;
  privacyClass: PrivacyClass;
}
