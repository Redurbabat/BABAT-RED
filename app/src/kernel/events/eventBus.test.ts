import { describe, expect, it, vi } from "vitest";
import { KernelEventBus } from "./eventBus";

describe("KernelEventBus", () => {
  it("liefert pro Ereignis einen vollständig typisierten Umschlag", () => {
    const bus = new KernelEventBus();
    const event = bus.emit("task.created", { taskId: "task-1", title: "Prüfen" }, "test");

    expect(event.name).toBe("task.created");
    expect(event.payload).toEqual({ taskId: "task-1", title: "Prüfen" });
    expect(event.source).toBe("test");
    expect(event.id).toBeTruthy();
  });

  it("entkoppelt Listener per Microtask und kann sie wieder abmelden", async () => {
    const bus = new KernelEventBus();
    const handler = vi.fn();
    const unsubscribe = bus.subscribe("task.completed", handler);

    bus.emit("task.completed", { taskId: "task-1", completedAt: "2026-08-09T10:00:00Z" }, "test");
    expect(handler).not.toHaveBeenCalled();
    await Promise.resolve();
    expect(handler).toHaveBeenCalledTimes(1);

    unsubscribe();
    bus.emit("task.completed", { taskId: "task-2", completedAt: "2026-08-09T11:00:00Z" }, "test");
    await Promise.resolve();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it("begrenzt den lokalen Verlauf", () => {
    const bus = new KernelEventBus();
    for (let index = 0; index < 120; index += 1) {
      bus.emit("task.created", { taskId: `task-${index}`, title: `Aufgabe ${index}` }, "test");
    }
    expect(bus.recentEvents()).toHaveLength(100);
    expect(bus.recentEvents(2)).toHaveLength(2);
  });
});
