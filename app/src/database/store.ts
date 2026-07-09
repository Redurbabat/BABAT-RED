import { createDefaultDB, type DB } from "./schema";

export const STORAGE_KEY = "meinOrganizer_v4";

export function deepMerge<T>(base: T, add: unknown): T {
  if (add === null || typeof add !== "object") return base;
  const result: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const k in add as Record<string, unknown>) {
    const addVal = (add as Record<string, unknown>)[k];
    if (Array.isArray(addVal) || typeof addVal !== "object" || addVal === null) {
      result[k] = addVal;
    } else {
      result[k] = deepMerge(result[k] ?? {}, addVal);
    }
  }
  return result as T;
}

/** Self-Heal für Pflicht-Unterlisten in Altdaten/Importen: viele Stellen
 * (SchuleService, HomeService, Statistik …) iterieren `f.noten`/`g.checks`
 * ohne Guard — ein importiertes Fach ohne `noten` riss sonst ganze Views um. */
export function heileListen(db: DB): void {
  (db.faecher ?? []).forEach((f) => { if (!Array.isArray(f.noten)) f.noten = []; });
  (db.gewohnheiten ?? []).forEach((g) => { if (!Array.isArray(g.checks)) g.checks = []; });
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

type Listener = () => void;

class DBStore {
  private state: DB;
  private listeners = new Set<Listener>();

  constructor() {
    this.state = createDefaultDB();
    this.load();
  }

  private load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      this.state = deepMerge(this.state, JSON.parse(raw));
      heileListen(this.state);
    } catch (e) {
      console.error("Daten beschädigt beim Laden:", e);
    }
  }

  getSnapshot = (): DB => this.state;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error("Speicher voll:", e);
    }
    this.listeners.forEach((l) => l());
  }

  update(mutator: (draft: DB) => void) {
    mutator(this.state);
    this.state = { ...this.state };
    this.save();
  }
}

export const dbStore = new DBStore();
