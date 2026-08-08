import type { AutoEintrag, BaustelleEintrag, DB } from "../../../../database/schema";
import type { BereichsMigration } from "../../../../database/migrationRunner";

/* ============================================================
 * 🧱🚗 Arbeitstage und Fahrten in IndexedDB
 * (Master-Audit Nr. 36, Stufe 7 der Klassifizierung)
 *
 * Die Klassifizierung nennt diese Stufe ausdrücklich „rechtlich relevante
 * Zeiten, besondere Sorgfalt beim Vergleich". Deshalb prüft der Beleg zu dieser
 * Welle nicht nur Anzahlen, sondern die **summierten Stunden und Kilometer** —
 * genau die Zahlen, auf die es ankommt.
 *
 * Zwei getrennte Bereiche in EINER Datenbank: Sie gehören fachlich zusammen
 * (Arbeitstag und Fahrt zur Baustelle), wachsen im selben Takt und werden im
 * selben Start-Schritt gespiegelt. Getrennte Objektspeicher, getrennte Marker —
 * ein Abbruch beim einen lässt den anderen unberührt.
 * ============================================================ */

const IDB_NAME = "babatred-arbeitszeit";
const STORE_BAUSTELLE = "baustelle";
const STORE_FAHRTEN = "fahrten";
export const BAUSTELLE_BEREICH = "baustelle";
export const AUTO_BEREICH = "autoTracking";

function oeffne(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      for (const name of [STORE_BAUSTELLE, STORE_FAHRTEN]) {
        const speicher = req.result.objectStoreNames.contains(name)
          ? req.transaction!.objectStore(name)
          : req.result.createObjectStore(name, { keyPath: "id" });
        // Beide Bereiche werden fast immer nach Datum ausgewertet.
        const feld = name === STORE_BAUSTELLE ? "datum" : "datum";
        if (!speicher.indexNames.contains(feld)) {
          speicher.createIndex(feld, feld, { unique: false });
        }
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

async function laden<T>(
  store: string,
  modus: IDBTransactionMode,
  arbeit: (s: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const idb = await oeffne();
  try {
    return await alsVersprechen(arbeit(idb.transaction(store, modus).objectStore(store)));
  } finally {
    try { idb.close(); } catch { /* Schliessen darf den Fehler nicht verdecken. */ }
  }
}

/** Ein Bereich = ein Objektspeicher; die Zugriffe sind identisch aufgebaut. */
function zugriff<T extends { id: string }>(store: string) {
  return {
    schreiben: (satz: T) => laden(store, "readwrite", (s) => s.put(satz)).then(() => undefined),
    loeschen: (id: string) => laden<undefined>(store, "readwrite", (s) => s.delete(id)),
    lesen: () => laden(store, "readonly", (s) => s.getAll() as IDBRequest<T[]>).then((a) => a ?? []),
    ids: () => laden(store, "readonly", (s) => s.getAllKeys()).then((a) => (a ?? []).map(String)),
  };
}

export const baustelleSpeicher = zugriff<BaustelleEintrag>(STORE_BAUSTELLE);
export const fahrtenSpeicher = zugriff<AutoEintrag>(STORE_FAHRTEN);

export function baustelleMigration(): BereichsMigration<BaustelleEintrag> {
  return {
    name: BAUSTELLE_BEREICH,
    lesen: (db: DB) => (Array.isArray(db.baustelle) ? db.baustelle : []),
    idVon: (e) => e.id,
    ziel: {
      schreiben: (_id, eintrag) => baustelleSpeicher.schreiben(eintrag),
      idsLesen: () => baustelleSpeicher.ids(),
    },
  };
}

export function fahrtenMigration(): BereichsMigration<AutoEintrag> {
  return {
    name: AUTO_BEREICH,
    lesen: (db: DB) => {
      const eintraege = db.autoTracking?.eintraege;
      return Array.isArray(eintraege) ? eintraege : [];
    },
    idVon: (e) => e.id,
    ziel: {
      schreiben: (_id, eintrag) => fahrtenSpeicher.schreiben(eintrag),
      idsLesen: () => fahrtenSpeicher.ids(),
    },
  };
}
