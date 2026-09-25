import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { RedDatabase } from "../database/RedDatabase";
import { NotificationService } from "./NotificationService";

describe("NotificationService", () => {
  let database: RedDatabase;
  let service: NotificationService;

  beforeEach(() => {
    database = new RedDatabase(`notification-test-${crypto.randomUUID()}`);
    service = new NotificationService(database);
  });

  afterEach(async () => {
    database.close();
    await database.delete();
  });

  it("marks an existing notification as read without removing it", async () => {
    const notification = await service.create({ type: "system", title: "Lokaler Test" });

    await service.markRead(notification.id);

    const saved = await database.notifications.get(notification.id);
    expect(saved?.readAt).toBeTruthy();
    expect(await database.notifications.count()).toBe(1);
  });

  it("reports a missing notification instead of silently closing the UI", async () => {
    await expect(service.markRead("missing-notification")).rejects.toThrow("nicht gefunden");
  });
});
