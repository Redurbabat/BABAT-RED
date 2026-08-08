import type { DB, FinanzEintrag } from "../../../../database/schema";
import type { BereichsMigration } from "../../../../database/migrationRunner";

/* ============================================================
 * 💰 Buchungen in IndexedDB (Master-Audit Nr. 33)
 *
 * Vierter Bereich, dasselbe Muster wie Nr. 31/32 — und aus demselben Grund:
 * `db.finanzen.eintraege` wird an **32 Stellen in 18 Dateien** synchron
 * gelesen. Der Speicherort wechselt, der Lesepfad nicht.
 *
 * Der Index auf `date` ist angelegt, weil die Aufgabe ihn verlangt und weil er
 * zeitraumbezogene Abfragen ohne weiteren Umbau möglich macht.
 *
 * ⚠️ Beträge werden hier **nicht angefasst** — kein Runden, kein Umrechnen in
 * Rappen (das ist Aufgabe 47). Ein Kopiervorgang kopiert.
 * ============================================================ */

const IDB_NAME = "babatred-finanzen";
const STORE = "buchungen";
export const FINANZ_BEREICH = "finanzEintraege";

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

export function buchungSchreiben(eintrag: FinanzEintrag): Promise<void> {
  return laden("readwrite", (s) => s.put(eintrag)).then(() => undefined);
}

export function buchungLoeschen(id: string): Promise<void> {
  return laden("readwrite", (s) => s.delete(id));
}

export function buchungenLesen(): Promise<FinanzEintrag[]> {
  return laden("readonly", (s) => s.getAll() as IDBRequest<FinanzEintrag[]>).then((a) => a ?? []);
}

export function buchungIds(): Promise<string[]> {
  return laden("readonly", (s) => s.getAllKeys()).then((a) => (a ?? []).map(String));
}

/** Buchungen eines Zeitraums über den Datums-Index. */
export function buchungenImZeitraum(von: string, bis: string): Promise<FinanzEintrag[]> {
  return laden("readonly", (s) =>
    s.index("date").getAll(IDBKeyRange.bound(von, bis)) as IDBRequest<FinanzEintrag[]>,
  ).then((a) => a ?? []);
}

export function finanzMigration(): BereichsMigration<FinanzEintrag> {
  return {
    name: FINANZ_BEREICH,
    lesen: (db: DB) => (Array.isArray(db.finanzen?.eintraege) ? db.finanzen.eintraege : []),
    idVon: (e) => e.id,
    ziel: {
      schreiben: (_id, eintrag) => buchungSchreiben(eintrag),
      idsLesen: () => buchungIds(),
    },
  };
}
