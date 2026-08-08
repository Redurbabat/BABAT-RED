import { kernelEventBus } from "../events/eventBus";

const CHANNEL_NAME = "babat-red-kernel-changes-v1";
const origin = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
  ? crypto.randomUUID()
  : "unsupported-runtime";

const channel = typeof BroadcastChannel !== "undefined"
  ? new BroadcastChannel(CHANNEL_NAME)
  : undefined;

const localListeners = new Set<(tables: string[]) => void>();

channel?.addEventListener("message", (event: MessageEvent<unknown>) => {
  const value = event.data;
  if (!value || typeof value !== "object") return;
  const message = value as { origin?: unknown; tables?: unknown };
  if (message.origin === origin || !Array.isArray(message.tables)) return;
  const tables = message.tables.filter((table): table is string => typeof table === "string");
  localListeners.forEach((listener) => listener(tables));
  kernelEventBus.emit("kernel.storage.changed", { tables, origin: String(message.origin ?? "other-tab") }, "database.changeChannel");
});

export function announceKernelTablesChanged(tables: string[]): void {
  const unique = [...new Set(tables)];
  channel?.postMessage({ origin, tables: unique });
  localListeners.forEach((listener) => listener(unique));
  kernelEventBus.emit("kernel.storage.changed", { tables: unique, origin }, "database.changeChannel");
}

export function subscribeKernelTableChanges(listener: (tables: string[]) => void): () => void {
  localListeners.add(listener);
  return () => localListeners.delete(listener);
}
