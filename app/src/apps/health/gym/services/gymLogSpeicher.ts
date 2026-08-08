import type { DB, GymLog } from "../../../../database/schema";
import type { BereichsMigration } from "../../../../database/migrationRunner";

/* ============================================================
 * 🏋️ Trainingssätze in IndexedDB (Master-Audit Nr. 31)
 *
 * Ziel-Seite der Migration. Der Lesepfad der App bleibt unverändert: Die Logs
 * liegen im Arbeitsspeicher weiter unter `db.redOs.gym.logs`, nur der Weg auf
 * die Platte führt jetzt hierher (siehe `database/eingefroreneBereiche.ts`).
 * ============================================================ */

const IDB_NAME = "babatred-gym";
const STORE = "logs";
/** Bereichsname = Marker-Schlüssel = Eintrag in EINGEFRORENE_BEREICHE. */
export const GYM_LOG_BEREICH = "gymLogs";

function oeffne(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) {
        req.result.createObjectStore(STORE, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function alsVersprechen<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function laden<T>(modus: IDBTransactionMode, arbeit: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const idb = await oeffne();
  try {
    return await alsVersprechen(arbeit(idb.transaction(STORE, modus).objectStore(STORE)));
  } finally {
    try { idb.close(); } catch { /* Schliessen darf den Fehler nicht verdecken. */ }
  }
}

/** `put` unter der Id — ein zweiter Lauf überschreibt, statt zu verdoppeln. */
export function gymLogSchreiben(log: GymLog): Promise<void> {
  return laden("readwrite", (s) => s.put(log)).then(() => undefined);
}

export function gymLogLoeschen(id: string): Promise<void> {
  return laden("readwrite", (s) => s.delete(id));
}

export function gymLogsLesen(): Promise<GymLog[]> {
  return laden("readonly", (s) => s.getAll() as IDBRequest<GymLog[]>).then((a) => a ?? []);
}

export function gymLogIds(): Promise<string[]> {
  return laden("readonly", (s) => s.getAllKeys()).then((a) => (a ?? []).map(String));
}

/** Auftrag für `migriereBereich` — die Verdrahtung, mehr nicht. */
export function gymLogMigration(): BereichsMigration<GymLog> {
  return {
    name: GYM_LOG_BEREICH,
    lesen: (db: DB) => {
      const logs = db.redOs?.gym?.logs;
      return Array.isArray(logs) ? logs : [];
    },
    idVon: (l) => l.id,
    ziel: {
      schreiben: (_id, log) => gymLogSchreiben(log),
      idsLesen: () => gymLogIds(),
    },
  };
}
