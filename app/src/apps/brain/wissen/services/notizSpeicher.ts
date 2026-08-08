import type { DB, WissenNotiz } from "../../../../database/schema";
import type { BereichsMigration } from "../../../../database/migrationRunner";

/* ============================================================
 * 🧠 Notizen in IndexedDB (Master-Audit Nr. 36, Stufe 6 der Klassifizierung)
 *
 * Der bislang grösste Fall: `redOs.notizen` wird an **176 Stellen in 39
 * Dateien** synchron gelesen — Graph, Rückverweise, Suche, Denkpartner,
 * Vault-Export, Dashboard-Widgets. Ein Umbau auf asynchrone Leser käme einer
 * Neuentwicklung des Brain-Bereichs gleich. Also derselbe eingefrorene Bereich
 * wie Nr. 31–33: Speicherort wechselt, Lesepfad bleibt.
 *
 * ⚠️ `redOs.notizVersionen` (die Fassungs-Historie) liegt in einem **eigenen**
 * localStorage-Schlüssel und ist hier NICHT betroffen — sie hat ihr eigenes
 * offenes Thema (Nr. 44: liegt in keiner Sicherung).
 * ============================================================ */

const IDB_NAME = "babatred-notizen";
const STORE = "notizen";
export const NOTIZ_BEREICH = "notizen";

function oeffne(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const speicher = req.result.objectStoreNames.contains(STORE)
        ? req.transaction!.objectStore(STORE)
        : req.result.createObjectStore(STORE, { keyPath: "id" });
      // Index auf das Änderungsdatum — die häufigste Sortierung im Brain.
      if (!speicher.indexNames.contains("geaendert")) {
        speicher.createIndex("geaendert", "geaendert", { unique: false });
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

export function notizSchreiben(notiz: WissenNotiz): Promise<void> {
  return laden("readwrite", (s) => s.put(notiz)).then(() => undefined);
}

export function notizLoeschen(id: string): Promise<void> {
  return laden("readwrite", (s) => s.delete(id));
}

export function notizenLesen(): Promise<WissenNotiz[]> {
  return laden("readonly", (s) => s.getAll() as IDBRequest<WissenNotiz[]>).then((a) => a ?? []);
}

export function notizIds(): Promise<string[]> {
  return laden("readonly", (s) => s.getAllKeys()).then((a) => (a ?? []).map(String));
}

export function notizMigration(): BereichsMigration<WissenNotiz> {
  return {
    name: NOTIZ_BEREICH,
    lesen: (db: DB) => {
      const notizen = db.redOs?.notizen;
      return Array.isArray(notizen) ? notizen : [];
    },
    idVon: (n) => n.id,
    ziel: {
      schreiben: (_id, notiz) => notizSchreiben(notiz),
      idsLesen: () => notizIds(),
    },
  };
}
