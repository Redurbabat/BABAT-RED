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
    const updated = await this.database.notifications.update(id, { readAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    if (updated !== 1) throw new Error("Benachrichtigung wurde nicht gefunden.");
  }
  async requestSystemPermission(): Promise<NotificationPermission | "unsupported"> {
    if (!("Notification" in window)) return "unsupported";
    return Notification.requestPermission();
  }
}
