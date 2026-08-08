import { createDefaultDB, type DB } from "./schema";
import {
  CURRENT_DB_VERSION,
  migratePersistedDb,
  preserveMigrationBackup,
} from "./migrations";
import {
  FITNESS_STATE_VERSION,
  sanitizeFitnessState,
} from "../apps/health/fitness/persistence/sanitizeFitnessState";
import { aktiverStorageKey, istDemoModus } from "./demoModus";
import { friereEin, synchronisiereBereiche, tauscheEingefrorenEin, tauscheZurueck } from "./eingefroreneBereiche";

export const STORAGE_KEY = "meinOrganizer_v4";
export const LAST_LOCAL_WRITE_KEY = "babatred_db_last_write_v1";

export function letzterLokalerWriteMs(
  storage: Pick<Storage, "getItem"> = localStorage,
): number {
  try {
    const value = Number(storage.getItem(LAST_LOCAL_WRITE_KEY) ?? 0);
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

/** Exakte optimistische Revision des persistierten DB-Payloads. */
export interface DbPayloadRevision {
  payload: string | null;
}

const KEINE_MIGRATIONS_PERSISTENZ: Pick<Storage, "getItem" | "setItem"> = {
  getItem: () => null,
  setItem: () => undefined,
};

/**
 * Schreibt Marker vor Payload und rollt den Marker bei einem Payload-Fehler
 * bestmöglich zurück. Mit Revision wird unmittelbar vor dem synchronen Write
 * konservativ abgebrochen, sobald ein anderer Tab inzwischen gespeichert hat.
 */
function schreibePayload(
  payload: string,
  erwarteteRevision?: DbPayloadRevision,
): boolean {
  let alterZeitstempel: string | null = null;
  try {
    // Im Demo-Modus zeigt der Schluessel auf den Demo-Speicher; der echte
    // Datensatz wird dann weder gelesen noch ueberschrieben.
    const schluessel = aktiverStorageKey(STORAGE_KEY);
    if (
      erwarteteRevision
      && localStorage.getItem(schluessel) !== erwarteteRevision.payload
    ) {
      return false;
    }
    alterZeitstempel = localStorage.getItem(LAST_LOCAL_WRITE_KEY);
    localStorage.setItem(LAST_LOCAL_WRITE_KEY, String(Date.now()));
    localStorage.setItem(schluessel, payload);
    speicherFehlerAufheben();
    return true;
  } catch (e) {
    try {
      if (alterZeitstempel === null) localStorage.removeItem(LAST_LOCAL_WRITE_KEY);
      else localStorage.setItem(LAST_LOCAL_WRITE_KEY, alterZeitstempel);
    } catch { /* Metadaten-Rollback bleibt best effort. */ }
    console.error("Speicher voll:", e);
    meldeSpeicherFehler(e);
    return false;
  }
}

/* ============================================================
 * Speicherfehler sichtbar machen (Master-Audit Nr. 29).
 * Gemessen (Nr. 23): Ab ~5 MB lehnt localStorage den Schreibvorgang ab. Bisher
 * landete das nur auf der Konsole — für den Nutzer sah es aus, als wäre alles
 * gespeichert, während die Änderung nur im Arbeitsspeicher stand. Das ist der
 * gefährlichste Zustand überhaupt: stiller Datenverlust.
 * Der Zustand bleibt bestehen, bis ein Speichervorgang wieder gelingt.
 * ============================================================ */
export interface SpeicherFehler {
  zeit: number;
  meldung: string;
}

let speicherFehler: SpeicherFehler | null = null;
const speicherHoerer = new Set<() => void>();

function meldeSpeicherFehler(e: unknown): void {
  speicherFehler = {
    zeit: Date.now(),
    meldung: e instanceof Error ? e.message : String(e),
  };
  speicherHoerer.forEach((h) => h());
}

/** Nach einem gelungenen Schreibvorgang: Warnung wieder zurücknehmen. */
function speicherFehlerAufheben(): void {
  if (!speicherFehler) return;
  speicherFehler = null;
  speicherHoerer.forEach((h) => h());
}

export function leseSpeicherFehler(): SpeicherFehler | null {
  return speicherFehler;
}

export function beobachteSpeicherFehler(hoerer: () => void): () => void {
  speicherHoerer.add(hoerer);
  return () => speicherHoerer.delete(hoerer);
}

/**
 * Persistenz-Gate für externe Restore-Pfade. Die Revision muss aus genau der
 * zuvor erfolgreich angelegten Vorsicherung stammen.
 */
export function schreibeDbPayloadBestaetigt(
  payload: string,
  erwarteteRevision: DbPayloadRevision,
): boolean {
  return schreibePayload(payload, erwarteteRevision);
}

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

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return wert !== null && typeof wert === "object" && !Array.isArray(wert);
}

function istZukuenftigeFitness(wert: unknown): wert is Record<string, unknown> {
  if (!istObjekt(wert)) return false;
  const version = wert.version;
  return typeof version === "number"
    && Number.isSafeInteger(version)
    && version > FITNESS_STATE_VERSION;
}

function findeZukuenftigeFitness(wert: unknown): Record<string, unknown> | null {
  if (!istObjekt(wert) || !istObjekt(wert.redOs)) return null;
  return istZukuenftigeFitness(wert.redOs.fitness) ? wert.redOs.fitness : null;
}

/** Self-Heal für Pflicht-Unterlisten in Altdaten/Importen: viele Stellen
 * (SchuleService, HomeService, Statistik …) iterieren `f.noten`/`g.checks`
 * ohne Guard — ein importiertes Fach ohne `noten` riss sonst ganze Views um. */
export function heileListen(db: DB): void {
  (db.faecher ?? []).forEach((f) => { if (!Array.isArray(f.noten)) f.noten = []; });
  (db.gewohnheiten ?? []).forEach((g) => { if (!Array.isArray(g.checks)) g.checks = []; });
  if (
    db.redOs?.fitness !== undefined
    && !istZukuenftigeFitness(db.redOs.fitness)
  ) {
    db.redOs.fitness = sanitizeFitnessState(db.redOs.fitness);
  }
}

export function readStoredDb(raw: string, storage: Pick<Storage, "getItem" | "setItem"> = localStorage): DB {
  const gelesen: unknown = JSON.parse(raw);
  const zukuenftigeFitness = findeZukuenftigeFitness(gelesen);
  const migration = migratePersistedDb(gelesen);
  // Ein Stand aus einer neueren RED-Version ist für diese Runtime opak. Weder
  // Defaults noch Self-Heal dürfen unbekannte Semantik hinzufügen/umschreiben.
  if (migration.fromVersion > CURRENT_DB_VERSION) {
    return migration.data as unknown as DB;
  }
  if (migration.changed) {
    try { preserveMigrationBackup(storage, raw, migration.fromVersion, migration.toVersion); }
    catch (e) { console.warn("Migrations-Sicherung konnte nicht angelegt werden:", e); }
  }
  const db = deepMerge(createDefaultDB(), migration.data);
  // Auch bei einer älteren DB-Hülle kann der Fitness-Teilbaum bereits von
  // einer neueren App stammen. migrateToV2 arbeitet auf einer Kopie; hier
  // setzen wir den unveränderten, zuvor gelesenen Teilbaum wieder ein.
  if (zukuenftigeFitness && db.redOs) {
    (db.redOs as unknown as Record<string, unknown>).fitness = zukuenftigeFitness;
  }
  heileListen(db);
  return db;
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** JSON lesen, ohne bei Schrott zu werfen — der Aufrufer behandelt `null`. */
function sicherGeparst(raw: string): unknown {
  try { return JSON.parse(raw); } catch { return null; }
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
    const raw = localStorage.getItem(aktiverStorageKey(STORAGE_KEY));
    if (!raw) return;
    friereEin(sicherGeparst(raw));
    try {
      this.state = readStoredDb(raw);
      this.listeners.forEach((l) => l());
    } catch (e) {
      console.error("Tab-Sync: Daten beschädigt:", e);
    }
  }

  private load() {
    const raw = localStorage.getItem(aktiverStorageKey(STORAGE_KEY));
    // Der GESPEICHERTE Stand ist der eingefrorene — nicht der geheilte.
    friereEin(raw ? sicherGeparst(raw) : null);
    if (!raw) {
      // Demo-Modus ohne vorhandene Beispieldaten: einmalig befüllen. Der
      // Import laeuft bewusst nachgelagert (dynamisch), damit die
      // Beispieldaten nicht im Start-Chunk landen.
      if (istDemoModus()) void this.ladeDemoDaten();
      return;
    }
    try {
      this.state = readStoredDb(raw);
    } catch (e) {
      console.error("Daten beschädigt beim Laden:", e);
    }
  }

  /** Beispieldaten nachladen und anzeigen (nur im Demo-Modus). */
  private async ladeDemoDaten() {
    try {
      const { baueDemoDb } = await import("./demoDaten");
      this.state = baueDemoDb();
      this.save();
    } catch (e) {
      console.error("Demo-Daten konnten nicht geladen werden:", e);
    }
  }

  /**
   * Serialisiert für localStorage. Für migrierte Bereiche wird der eingefrorene
   * Originalwert eingesetzt (Nr. 31) — die im Arbeitsspeicher gewachsene Liste
   * lebt in IndexedDB weiter. Der Tausch ist rein synchron und wird im
   * `finally` zurückgenommen; dazwischen sieht kein Leser den falschen Stand.
   */
  private serialisiere(zustand: DB): string {
    const verdraengt = tauscheEingefrorenEin(zustand);
    try {
      return JSON.stringify(zustand);
    } finally {
      tauscheZurueck(zustand, verdraengt);
    }
  }

  getSnapshot = (): DB => this.state;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  save() {
    if (externerRestoreAktiv) return; // Restore angewendet → alter In-Memory-State darf nicht mehr schreiben
    let payload: string;
    try {
      payload = this.serialisiere(this.state);
    } catch (e) {
      console.error("Daten konnten nicht serialisiert werden:", e);
      this.listeners.forEach((l) => l());
      return;
    }
    const gespeichert = schreibePayload(payload);
    if (gespeichert) tabKanal?.postMessage("changed");
    // Zielspeicher an den Arbeitsspeicher angleichen (Nr. 31/32) — erfasst
    // JEDEN Schreiber, nicht nur die an den bekannten Stellen.
    synchronisiereBereiche(this.state);
    this.listeners.forEach((l) => l());
  }

  /**
   * Ändert den Arbeitsspeicher-Stand OHNE zu speichern (Nr. 31): Beim Laden der
   * Gym-Logs aus IndexedDB in `db.redOs.gym.logs` gibt es nichts zu sichern —
   * die Daten stehen bereits an ihrem endgültigen Ort. Ein voller
   * Schreibvorgang bei jedem Start (bei 2 MB ~92 ms, Nr. 23) wäre reine Last.
   */
  aktualisiereOhneSpeichern(mutator: (draft: DB) => void) {
    mutator(this.state);
    this.state = { ...this.state };
    this.listeners.forEach((l) => l());
  }

  update(mutator: (draft: DB) => void) {
    mutator(this.state);
    this.state = { ...this.state };
    this.save();
  }

  /**
   * Kritischer, bestätigbarer Write für Import/Restore-nahe Mutationen.
   * Der Mutator arbeitet auf einer tiefen JSON-Kopie; Live-State und
   * localStorage wechseln erst, wenn der vollständige Payload geschrieben ist.
   */
  updateBestaetigt(
    mutator: (draft: DB) => void,
    erwarteteRevision?: DbPayloadRevision,
  ): boolean {
    if (externerRestoreAktiv) return false;

    let kandidat: DB;
    let payload: string;
    try {
      // Bei CAS ist die gesicherte Revision die autoritative Mutationsbasis.
      // `this.state` kann den Broadcast eines anderen Tabs noch nicht gesehen
      // haben, obwohl dessen Payload bereits gesichert und weiterhin aktuell ist.
      const basis = erwarteteRevision
        ? (
            erwarteteRevision.payload === null
              ? createDefaultDB()
              : readStoredDb(erwarteteRevision.payload, KEINE_MIGRATIONS_PERSISTENZ)
          )
        : this.state;
      kandidat = JSON.parse(JSON.stringify(basis)) as DB;
      mutator(kandidat);
      payload = this.serialisiere(kandidat);
    } catch (e) {
      console.error("Kritische Datenänderung konnte nicht vorbereitet werden:", e);
      return false;
    }

    if (!schreibePayload(payload, erwarteteRevision)) {
      return false;
    }

    this.state = { ...kandidat };
    synchronisiereBereiche(this.state);
    tabKanal?.postMessage("changed");
    this.listeners.forEach((listener) => listener());
    return true;
  }
}

export const dbStore = new DBStore();

/**
 * Der KOMPLETTE Stand als JSON — ohne den Einfrier-Tausch (Nr. 31).
 *
 * Für Sicherungen ist genau das nötig: `localStorage` enthält für migrierte
 * Bereiche nur noch den eingefrorenen Stand. Eine Sicherung, die von dort liest,
 * hätte alles verloren, was seit der Migration dazugekommen ist — ein Backup,
 * das schweigend unvollständig ist, ist schlimmer als keines (Nr. 39).
 */
export function vollstaendigerPayload(): string {
  return JSON.stringify(dbStore.getSnapshot());
}
