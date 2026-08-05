import { describe, expect, it } from "vitest";
import { moveNexusBlock, normalizeNexusOrder, orderByWeeklyUsage, shiftNexusBlock } from "./NexusPersonalization";

describe("Nexus-Personalisierung", () => {
  it("heilt gespeicherte Reihenfolgen ohne Duplikate", () => {
    const order = normalizeNexusOrder(["recent", "recent", "signals", "unbekannt"]);
    expect(order.slice(0, 2)).toEqual(["recent", "signals"]);
    expect(new Set(order).size).toBe(order.length);
    expect(order).toContain("operations");
  });

  it("verschiebt Blöcke per Drop oder Tastatur", () => {
    const start = normalizeNexusOrder(null);
    expect(moveNexusBlock(start, "trends", "recent")[1]).toBe("trends");
    expect(shiftNexusBlock(start, "recent", -1)[0]).toBe("recent");
  });

  it("priorisiert häufig genutzte Module stabil", () => {
    const items = [{ tab: "learning" }, { tab: "finance" }, { tab: "knowledge" }];
    expect(orderByWeeklyUsage(items, { knowledge: 8, finance: 3 }).map((item) => item.tab))
      .toEqual(["knowledge", "finance", "learning"]);
  });
});
