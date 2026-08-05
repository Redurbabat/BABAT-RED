export const NEXUS_BLOCKS = ["operations", "recent", "signals", "quick", "discover", "apps", "blick", "trends"] as const;
export type NexusBlockId = (typeof NEXUS_BLOCKS)[number];

export function normalizeNexusOrder(raw: unknown): NexusBlockId[] {
  const known = new Set<string>(NEXUS_BLOCKS);
  const input = Array.isArray(raw) ? raw.filter((id): id is NexusBlockId => typeof id === "string" && known.has(id)) : [];
  return [...new Set(input), ...NEXUS_BLOCKS.filter((id) => !input.includes(id))];
}

export function moveNexusBlock(order: NexusBlockId[], id: NexusBlockId, target: NexusBlockId): NexusBlockId[] {
  if (id === target) return order;
  const next = order.filter((item) => item !== id);
  const targetIndex = next.indexOf(target);
  if (targetIndex < 0) return order;
  next.splice(targetIndex, 0, id);
  return next;
}

export function shiftNexusBlock(order: NexusBlockId[], id: NexusBlockId, delta: -1 | 1): NexusBlockId[] {
  const index = order.indexOf(id);
  const target = index + delta;
  if (index < 0 || target < 0 || target >= order.length) return order;
  const next = [...order];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function orderByWeeklyUsage<T extends { tab: string }>(items: T[], usage: Record<string, number>): T[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (usage[b.item.tab] ?? 0) - (usage[a.item.tab] ?? 0) || a.index - b.index)
    .map(({ item }) => item);
}
