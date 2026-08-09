import { createEntityId } from "../core/entity";
import type {
  AnyKernelEvent,
  KernelEventEnvelope,
  KernelEventMap,
  KernelEventName,
} from "./eventMap";

type KernelEventHandler<TName extends KernelEventName> = (
  event: KernelEventEnvelope<KernelEventMap[TName]> & { name: TName },
) => void | Promise<void>;

type AnyKernelEventHandler = (event: AnyKernelEvent) => void | Promise<void>;

const HISTORY_LIMIT = 100;

export class KernelEventBus {
  private readonly handlers = new Map<KernelEventName, Set<AnyKernelEventHandler>>();
  private readonly allHandlers = new Set<AnyKernelEventHandler>();
  private readonly history: AnyKernelEvent[] = [];

  emit<TName extends KernelEventName>(
    name: TName,
    payload: KernelEventMap[TName],
    source: string,
  ): AnyKernelEvent {
    const event = {
      id: createEntityId<string>(),
      name,
      occurredAt: new Date().toISOString(),
      source,
      payload,
    } as AnyKernelEvent;

    this.history.unshift(event);
    if (this.history.length > HISTORY_LIMIT) this.history.length = HISTORY_LIMIT;

    queueMicrotask(() => {
      const listeners = [
        ...(this.handlers.get(name) ?? []),
        ...this.allHandlers,
      ];
      for (const listener of listeners) {
        Promise.resolve(listener(event)).catch((error: unknown) => {
          console.error(`RED Kernel Event-Handler für ${name} fehlgeschlagen:`, error);
        });
      }
    });

    return event;
  }

  subscribe<TName extends KernelEventName>(
    name: TName,
    handler: KernelEventHandler<TName>,
  ): () => void {
    const listeners = this.handlers.get(name) ?? new Set<AnyKernelEventHandler>();
    const listener = handler as AnyKernelEventHandler;
    listeners.add(listener);
    this.handlers.set(name, listeners);
    return () => listeners.delete(listener);
  }

  subscribeAll(handler: AnyKernelEventHandler): () => void {
    this.allHandlers.add(handler);
    return () => this.allHandlers.delete(handler);
  }

  recentEvents(limit = HISTORY_LIMIT): AnyKernelEvent[] {
    return this.history.slice(0, Math.max(0, limit));
  }

  clearForTests(): void {
    this.handlers.clear();
    this.allHandlers.clear();
    this.history.length = 0;
  }
}

export const kernelEventBus = new KernelEventBus();

export const emitKernelEvent = kernelEventBus.emit.bind(kernelEventBus);
export const subscribeKernelEvent = kernelEventBus.subscribe.bind(kernelEventBus);
