import { z } from "zod";
import { createEntityBase, createEntityId, type CalendarEventId } from "../../core/entity";
import { kernelEventBus } from "../../events/eventBus";
import { nextLocalDate, type LocalDate } from "../../../shared/platform/dates";
import { getRedDatabase } from "../databaseInstance";
import type { CalendarEventRecord } from "../models/productivity";
import { EntityRepository } from "./EntityRepository";

const newEventSchema = z.object({
  title: z.string().trim().min(1).max(240),
  startsAt: z.string().min(10),
  endsAt: z.string().optional(),
  allDay: z.boolean().default(false),
  location: z.string().trim().max(240).optional(),
  notes: z.string().max(20_000).optional(),
});

export class EventRepository extends EntityRepository<CalendarEventRecord> {
  constructor() {
    super(getRedDatabase().calendarEvents, "calendarEvents");
  }

  listForLocalDate(date: LocalDate): Promise<CalendarEventRecord[]> {
    return this.table
      .where("startsAt")
      .between(date, nextLocalDate(date), true, false)
      .filter((event) => !event.deletedAt)
      .sortBy("startsAt");
  }

  async create(input: z.input<typeof newEventSchema>): Promise<CalendarEventRecord> {
    const value = newEventSchema.parse(input);
    const record: CalendarEventRecord = {
      ...createEntityBase(createEntityId<CalendarEventId>()),
      ...value,
      privacyClass: "normal",
    };
    await this.put(record);
    kernelEventBus.emit("event.created", { eventId: record.id, startsAt: record.startsAt }, "EventRepository");
    return record;
  }
}
