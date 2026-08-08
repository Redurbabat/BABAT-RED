import { todayLocalDate } from "../../shared/platform/dates";
import { EventRepository } from "../database/repositories/EventRepository";
import { TaskRepository } from "../database/repositories/TaskRepository";
import { FinanceRepository, HealthRepository, KnowledgeRepository } from "../database/repositories/domainRepositories";

export type QuickCaptureCommand =
  | { type: "task"; title: string; dueAt?: string }
  | { type: "note"; title: string; content: string }
  | { type: "event"; title: string; date: string; time?: string }
  | { type: "expense"; amountMajor: number; category: string; note?: string; date?: string }
  | { type: "weight"; kilograms: number; date?: string }
  | { type: "water"; millilitres: number; date?: string };

export interface QuickCaptureResult {
  entityType: QuickCaptureCommand["type"];
  entityId: string;
  message: string;
}

export class QuickCaptureService {
  async capture(command: QuickCaptureCommand): Promise<QuickCaptureResult> {
    if (command.type === "task") {
      const record = await new TaskRepository().create({ title: command.title, dueAt: command.dueAt });
      return { entityType: command.type, entityId: record.id, message: "Aufgabe wurde lokal gespeichert." };
    }
    if (command.type === "note") {
      const record = await new KnowledgeRepository().createNote({ title: command.title, content: command.content });
      return { entityType: command.type, entityId: record.id, message: "Notiz wurde lokal gespeichert." };
    }
    if (command.type === "event") {
      const startsAt = `${command.date}${command.time ? `T${command.time}:00` : ""}`;
      const record = await new EventRepository().create({ title: command.title, startsAt, allDay: !command.time });
      return { entityType: command.type, entityId: record.id, message: "Termin wurde lokal gespeichert." };
    }
    if (command.type === "expense") {
      const record = await new FinanceRepository().createExpense({
        amountMajor: command.amountMajor,
        category: command.category,
        note: command.note,
        bookedAt: command.date ?? todayLocalDate(),
      });
      return { entityType: command.type, entityId: record.id, message: "Ausgabe wurde lokal gespeichert." };
    }
    if (command.type === "weight") {
      const record = await new HealthRepository().logMetric({
        kind: "weight",
        measuredAt: command.date ?? todayLocalDate(),
        value: command.kilograms,
        unit: "kg",
      });
      return { entityType: command.type, entityId: record.id, message: "Gewicht wurde lokal gespeichert." };
    }
    const record = await new HealthRepository().logMetric({
      kind: "water",
      measuredAt: command.date ?? todayLocalDate(),
      value: command.millilitres,
      unit: "ml",
    });
    return { entityType: command.type, entityId: record.id, message: "Wasser wurde lokal gespeichert." };
  }
}
