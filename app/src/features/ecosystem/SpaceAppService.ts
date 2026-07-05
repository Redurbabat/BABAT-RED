import { useSyncExternalStore } from "react";

/* 🧩 RED Space Workspace — echter, funktionaler Speicher je Space.
 * Aufgaben/Einträge, Notizen und Zähler/Tracker, pro Space persistent in
 * localStorage (redOs.spaceApps). Lokal-first, isoliert von der grossen
 * DB — additiv & risikoarm. Reaktiv via useSyncExternalStore. */

export type SpaceItem = { id: string; text: string; done: boolean };
export type SpaceTracker = { id: string; label: string; value: number };
export type SpaceApp = { items: SpaceItem[]; notes: string; trackers: SpaceTracker[] };

type Store = Record<string, SpaceApp>;

const KEY = "redOs.spaceApps";
const EMPTY: SpaceApp = { items: [], notes: "", trackers: [] };

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function read(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Store) : {};
  } catch {
    return {};
  }
}

let store: Store = read();
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* Speicher voll/blockiert — Änderung gilt für die Session */
  }
  listeners.forEach((l) => l());
}

function app(spaceId: string): SpaceApp {
  return store[spaceId] ?? EMPTY;
}

function mutate(spaceId: string, fn: (a: SpaceApp) => SpaceApp) {
  const cur = store[spaceId] ?? { items: [], notes: "", trackers: [] };
  store = { ...store, [spaceId]: fn({ ...cur }) };
  persist();
}

/* ---------- Aufgaben / Einträge ---------- */
export function addItem(spaceId: string, text: string) {
  const t = text.trim();
  if (!t) return;
  mutate(spaceId, (a) => ({ ...a, items: [{ id: uid(), text: t, done: false }, ...a.items] }));
}
export function toggleItem(spaceId: string, id: string) {
  mutate(spaceId, (a) => ({
    ...a,
    items: a.items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)),
  }));
}
export function removeItem(spaceId: string, id: string) {
  mutate(spaceId, (a) => ({ ...a, items: a.items.filter((i) => i.id !== id) }));
}

/* ---------- Notizen ---------- */
export function setNotes(spaceId: string, notes: string) {
  mutate(spaceId, (a) => ({ ...a, notes }));
}

/* ---------- Tracker / Zähler ---------- */
export function addTracker(spaceId: string, label: string) {
  const l = label.trim();
  if (!l) return;
  mutate(spaceId, (a) => ({ ...a, trackers: [...a.trackers, { id: uid(), label: l, value: 0 }] }));
}
export function stepTracker(spaceId: string, id: string, delta: number) {
  mutate(spaceId, (a) => ({
    ...a,
    trackers: a.trackers.map((t) => (t.id === id ? { ...t, value: Math.max(0, t.value + delta) } : t)),
  }));
}
export function removeTracker(spaceId: string, id: string) {
  mutate(spaceId, (a) => ({ ...a, trackers: a.trackers.filter((t) => t.id !== id) }));
}

/* ---------- reaktiver Zugriff ---------- */
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useSpaceApp(spaceId: string): SpaceApp {
  return useSyncExternalStore(
    subscribe,
    () => app(spaceId),
    () => app(spaceId),
  );
}
