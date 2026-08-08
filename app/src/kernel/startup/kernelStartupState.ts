export type KernelStartupStatus = "idle" | "running" | "ready" | "failed" | "unsupported" | "demo";

export interface KernelStartupSnapshot {
  status: KernelStartupStatus;
  message?: string;
  migrationId?: string;
}

let snapshot: KernelStartupSnapshot = { status: "idle" };
const listeners = new Set<() => void>();

export function getKernelStartupSnapshot(): KernelStartupSnapshot {
  return snapshot;
}

export function subscribeKernelStartup(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateKernelStartup(next: KernelStartupSnapshot): void {
  snapshot = next;
  listeners.forEach((listener) => listener());
}
