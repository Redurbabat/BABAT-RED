import { useSyncExternalStore } from "react";

/* 🗃 Strukturierte Datensätze je Space — für die maßgeschneiderten Mini-Apps
 * (Music/Movies-Bibliothek, Crypto-Watchlist, Inventar …). Jeder Record ist
 * eine Feld-Map; die App entscheidet über die Felder (customApps.ts).
 * Plus ein kleiner Zahlen-KV (z. B. Focus-Sessions). Persistent in
 * localStorage, lokal-first, isoliert von der grossen DB. */

export type FieldValue = string | number;
export type SpaceRecord = { id: string; fields: Record<string, FieldValue> };

type RecStore = Record<string, SpaceRecord[]>;
type KvStore = Record<string, Record<string, number>>;

const REC_KEY = "redOs.spaceRecords";
const KV_KEY = "redOs.spaceKV";

function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function load<T>(key: string): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : ({} as T);
  } catch {
    return {} as T;
  }
}

let recStore: RecStore = load<RecStore>(REC_KEY);
let kvStore: KvStore = load<KvStore>(KV_KEY);
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}
function persistRec() {
  try { localStorage.setItem(REC_KEY, JSON.stringify(recStore)); } catch { /* ignore */ }
  emit();
}
function persistKv() {
  try { localStorage.setItem(KV_KEY, JSON.stringify(kvStore)); } catch { /* ignore */ }
  emit();
}

const EMPTY: SpaceRecord[] = [];

/* ---------- Records ---------- */
export function addRecord(spaceId: string, fields: Record<string, FieldValue>) {
  const list = recStore[spaceId] ?? [];
  recStore = { ...recStore, [spaceId]: [{ id: uid(), fields }, ...list] };
  persistRec();
}
export function updateRecord(spaceId: string, id: string, patch: Record<string, FieldValue>) {
  const list = recStore[spaceId] ?? [];
  recStore = {
    ...recStore,
    [spaceId]: list.map((r) => (r.id === id ? { ...r, fields: { ...r.fields, ...patch } } : r)),
  };
  persistRec();
}
export function removeRecord(spaceId: string, id: string) {
  const list = recStore[spaceId] ?? [];
  recStore = { ...recStore, [spaceId]: list.filter((r) => r.id !== id) };
  persistRec();
}
export function useRecords(spaceId: string): SpaceRecord[] {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    () => recStore[spaceId] ?? EMPTY,
    () => recStore[spaceId] ?? EMPTY,
  );
}

/* ---------- Zahlen-KV ---------- */
export function setKV(spaceId: string, key: string, value: number) {
  const cur = kvStore[spaceId] ?? {};
  kvStore = { ...kvStore, [spaceId]: { ...cur, [key]: value } };
  persistKv();
}
export function useKV(spaceId: string, key: string): number {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    () => kvStore[spaceId]?.[key] ?? 0,
    () => kvStore[spaceId]?.[key] ?? 0,
  );
}
