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
  // neu #58: redundante localStorage-Writes vermeiden. Das UI wird bei jedem
  // update() sofort benachrichtigt (React bleibt reaktiv), aber die teure
  // JSON-Serialisierung + setItem wird pro Task-Tick nur EINMAL ausgeführt
  // (Microtask-Coalescing). Löst mehrere update()-Aufrufe innerhalb einer
  // synchronen Kaskade in einen einzigen Write auf.
  // Bewusst KEIN zeitbasiertes Debounce: das würde ein Fenster öffnen, in dem
  // ein bereits eingeplanter (veralteter) Write einen externen localStorage-
  // Schreibvorgang (anderer Tab / Test-Seed) überschreiben kann. Der
  // Microtask leert die Warteschlange noch im selben Task — vor jeder
  // Navigation oder jedem nächsten Kommando — also ohne solche Race.
  private persistGeplant = false;
  private dirty = false;

  constructor() {
    this.state = createDefaultDB();
    this.load();
    if (typeof window !== "undefined") {
      const flush = () => this.flush();
      // Belt & suspenders: falls der Microtask je nicht mehr feuert (Tab-Kill
      // mitten im Task), sichert der Unload-/Hidden-Hook den letzten Stand.
      window.addEventListener("beforeunload", flush);
      window.addEventListener("pagehide", flush);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") this.flush();
      });
    }
  }

  /** Schreibt sofort auf die Platte, falls noch ungespeicherte Änderungen anliegen. */
  flush() {
    if (this.dirty) this.persist();
  }

  private persist() {
    this.dirty = false;
    this.persistGeplant = false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error("Speicher voll:", e);
    }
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
    // Persistenz auf den nächsten Microtask einplanen, UI aber sofort
    // benachrichtigen. Mehrere synchrone save()-Aufrufe teilen sich einen Write.
    this.dirty = true;
    if (!this.persistGeplant) {
      this.persistGeplant = true;
      queueMicrotask(() => { if (this.dirty) this.persist(); });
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

// neu #58: kleiner Debug-/Test-Griff (wie __uniGraph) — macht die Persistenz-
// Drosselung nachweisbar: `hatUngesicherte()` ist direkt nach einem update()
// true (Write steht noch aus) und nach `flush()` false.
if (typeof window !== "undefined") {
  (window as unknown as { __redStore?: unknown }).__redStore = {
    flush: () => dbStore.flush(),
    hatUngesicherte: () => (dbStore as unknown as { dirty: boolean }).dirty,
  };
}
