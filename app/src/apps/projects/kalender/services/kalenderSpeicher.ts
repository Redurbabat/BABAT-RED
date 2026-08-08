import type { DB, KalenderEvent } from "../../../../database/schema";
import type { BereichsMigration } from "../../../../database/migrationRunner";

/* ============================================================
 * 📅 Termine in IndexedDB (Master-Audit Nr. 32)
 *
 * Zielspeicher mit **Index auf `date`**, wie die Aufgabe es verlangt. Der Index
 * wird angelegt, damit ein zeitraumbezogenes Lesen später ohne weiteren Umbau
 * möglich ist — genutzt wird er heute noch nicht, siehe die Begründung im
 * Audit-Eintrag: Acht Module (Rückblick, Zeitmaschine, Statistik, Atlas …)
 * werten die **gesamte** Historie aus. Ein Speicher, der nur einen Monat
 * liefert, würde genau diese Auswertungen kaputtmachen.
 * ============================================================ */

const IDB_NAME = "babatred-kalender";
const STORE = "events";
export const KALENDER_BEREICH = "kalender";

function oeffne(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const speicher = req.result.objectStoreNames.contains(STORE)
        ? req.transaction!.objectStore(STORE)
        : req.result.createObjectStore(STORE, { keyPath: "id" });
      if (!speicher.indexNames.contains("date")) {
        speicher.createIndex("date", "date", { unique: false });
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

export function terminSchreiben(event: KalenderEvent): Promise<void> {
  return laden("readwrite", (s) => s.put(event)).then(() => undefined);
}

export function terminLoeschen(id: string): Promise<void> {
  return laden("readwrite", (s) => s.delete(id));
}

export function termineLesen(): Promise<KalenderEvent[]> {
  return laden("readonly", (s) => s.getAll() as IDBRequest<KalenderEvent[]>).then((a) => a ?? []);
}

export function terminIds(): Promise<string[]> {
  return laden("readonly", (s) => s.getAllKeys()).then((a) => (a ?? []).map(String));
}

/** Termine eines Zeitraums über den Datums-Index (heute ungenutzt, siehe oben —
 * aber getestet, damit der Index nicht als tote Zusage im Code steht). */
export function termineImZeitraum(von: string, bis: string): Promise<KalenderEvent[]> {
  return laden("readonly", (s) =>
    s.index("date").getAll(IDBKeyRange.bound(von, bis)) as IDBRequest<KalenderEvent[]>,
  ).then((a) => a ?? []);
}

export function kalenderMigration(): BereichsMigration<KalenderEvent> {
  return {
    name: KALENDER_BEREICH,
    lesen: (db: DB) => (Array.isArray(db.kalender) ? db.kalender : []),
    idVon: (e) => e.id,
    ziel: {
      schreiben: (_id, event) => terminSchreiben(event),
      idsLesen: () => terminIds(),
    },
  };
}
