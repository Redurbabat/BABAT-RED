import { useLiveQuery } from "dexie-react-hooks";
import { todayLocalDate, type LocalDate } from "../../../shared/platform/dates";
import { NotificationService } from "../../notifications/NotificationService";
import { getRedDatabase } from "../databaseInstance";
import type { TransactionRecord } from "../models/finance";
import type { HealthMetricRecord } from "../models/health";
import type { NoteRecord } from "../models/knowledge";
import type { NotificationRecord, SettingsRecord } from "../models/platform";
import type { CalendarEventRecord, ProjectRecord, TaskRecord } from "../models/productivity";
import { EventRepository } from "../repositories/EventRepository";
import { ProjectRepository } from "../repositories/ProjectRepository";
import { TaskRepository } from "../repositories/TaskRepository";
import {
  FinanceRepository,
  HealthRepository,
  KnowledgeRepository,
} from "../repositories/domainRepositories";

const taskRepository = new TaskRepository();
const eventRepository = new EventRepository();
const projectRepository = new ProjectRepository();
const healthRepository = new HealthRepository();
const financeRepository = new FinanceRepository();
const knowledgeRepository = new KnowledgeRepository();
const notificationService = new NotificationService();

export interface KernelProfile {
  name: string;
  emoji?: string;
  email?: string;
  role?: string;
}

export interface HealthSnapshot {
  waterMl: number;
  sleep?: HealthMetricRecord;
  weight?: HealthMetricRecord;
  steps?: HealthMetricRecord;
}

function profileFromSetting(setting: SettingsRecord | undefined): KernelProfile {
  if (!setting?.value || typeof setting.value !== "object") return { name: "BABAT" };
  const value = setting.value as Record<string, unknown>;
  return {
    name: typeof value.name === "string" && value.name.trim() ? value.name : "BABAT",
    emoji: typeof value.emoji === "string" ? value.emoji : undefined,
    email: typeof value.email === "string" ? value.email : undefined,
    role: typeof value.rolle === "string" ? value.rolle : undefined,
  };
}

export function useOpenTasks(limit = 50): TaskRecord[] {
  return useLiveQuery(() => taskRepository.listOpen().then((items) => items.slice(0, limit)), [limit], []) ?? [];
}

export function useTodayEvents(date: LocalDate = todayLocalDate()): CalendarEventRecord[] {
  return useLiveQuery(() => eventRepository.listForLocalDate(date), [date], []) ?? [];
}

export function useActiveProjects(limit = 30): ProjectRecord[] {
  return useLiveQuery(() => projectRepository.listActive(limit), [limit], []) ?? [];
}

export function useHealthSnapshot(date: LocalDate = todayLocalDate()): HealthSnapshot {
  return useLiveQuery(async () => {
    const [water, sleep, weight, steps] = await Promise.all([
      healthRepository.listForLocalDate("water", date),
      healthRepository.listLatest("sleep", 1),
      healthRepository.listLatest("weight", 1),
      healthRepository.listLatest("steps", 1),
    ]);
    return {
      waterMl: water.reduce((total, metric) => total + metric.value, 0),
      sleep: sleep[0],
      weight: weight[0],
      steps: steps[0],
    };
  }, [date], { waterMl: 0 }) ?? { waterMl: 0 };
}

export function useRecentTransactions(limit = 50): TransactionRecord[] {
  return useLiveQuery(() => financeRepository.listRecent(limit), [limit], []) ?? [];
}

export function useRecentNotes(limit = 30): NoteRecord[] {
  return useLiveQuery(() => knowledgeRepository.listRecentlyUpdated(limit), [limit], []) ?? [];
}

export function useKernelProfile(): KernelProfile {
  return useLiveQuery(
    () => getRedDatabase().settings.get("profile").then(profileFromSetting),
    [],
    { name: "BABAT" },
  ) ?? { name: "BABAT" };
}

export function useUnreadNotifications(): NotificationRecord[] {
  return useLiveQuery(() => notificationService.listUnread(), [], []) ?? [];
}
