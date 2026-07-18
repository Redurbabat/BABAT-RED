import { createDefaultDB, type DB } from "./schema";
import { migratePersistedDb, preserveMigrationBackup } from "./migrations";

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

export function readStoredDb(raw: string, storage: Pick<Storage, "getItem" | "setItem"> = localStorage): DB {
  const migration = migratePersistedDb(JSON.parse(raw));
  if (migration.changed) {
    try { preserveMigrationBackup(storage, raw, migration.fromVersion, migration.toVersion); }
    catch (e) { console.warn("Migrations-Sicherung konnte nicht angelegt werden:", e); }
  }
  const db = deepMerge(createDefaultDB(), migration.data);
  heileListen(db);
  return db;
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

type Listener = () => void;

/* Scout S-034: Zwei offene Tabs teilen sich denselben localStorage und
 * überschrieben sich bisher stumm gegenseitig (Last-Write-Wins). Der Kanal
 * meldet jede Speicherung an die anderen Tabs, die daraufhin frisch laden.
 * Der Sender empfängt seine eigene Nachricht nicht — keine Schleife. */
const tabKanal = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("babat-red-db") : null;

/* Externe Restore-Pfade (Cloud-Backup, Auto-Snapshot) schreiben STORAGE_KEY direkt
 * am Store vorbei. Dieser Helfer (a) meldet den Restore an andere Tabs, damit sie
 * frisch laden statt ihn beim nächsten save() still zu überschreiben, und (b) friert
 * die save()-Schreiber DIESES Tabs bis zum fälligen Reload ein — der In-Memory-State
 * ist nach einem Restore veraltet und darf localStorage nicht mehr anfassen. */
let externerRestoreAktiv = false;
export function meldeExternenRestore(): void {
  externerRestoreAktiv = true;
  tabKanal?.postMessage("changed");
}

class DBStore {
  private state: DB;
  private listeners = new Set<Listener>();

  constructor() {
    this.state = createDefaultDB();
    this.load();
    tabKanal?.addEventListener("message", (e) => {
      if (e.data === "changed") this.ladeVonAnderemTab();
    });
  }

  /** Anderer Tab hat gespeichert → Zustand frisch aus localStorage aufbauen. */
  private ladeVonAnderemTab() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      this.state = readStoredDb(raw);
      this.listeners.forEach((l) => l());
    } catch (e) {
      console.error("Tab-Sync: Daten beschädigt:", e);
    }
  }

  private load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      this.state = readStoredDb(raw);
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
    if (externerRestoreAktiv) return; // Restore angewendet → alter In-Memory-State darf nicht mehr schreiben
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      tabKanal?.postMessage("changed");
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
