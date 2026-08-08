import { createEntityBase } from "../core/entity";
import type { RedDatabase } from "../database/RedDatabase";
import { getRedDatabase } from "../database/databaseInstance";
import type { NotificationRecord } from "../database/models/platform";

export class NotificationService {
  private readonly database: RedDatabase;
  constructor(database: RedDatabase = getRedDatabase()) { this.database = database; }

  async create(input: Pick<NotificationRecord, "type" | "title" | "message" | "route">): Promise<NotificationRecord> {
    const notification: NotificationRecord = { ...createEntityBase("notification"), ...input, privacyClass: "normal" };
    await this.database.notifications.add(notification);
    return notification;
  }
  listUnread(): Promise<NotificationRecord[]> {
    return this.database.notifications.filter((item) => !item.deletedAt && !item.readAt).reverse().sortBy("createdAt");
  }
  async markRead(id: string): Promise<void> {
    await this.database.notifications.update(id, { readAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
  }
  async requestSystemPermission(): Promise<NotificationPermission | "unsupported"> {
    if (!("Notification" in window)) return "unsupported";
    return Notification.requestPermission();
  }
}
