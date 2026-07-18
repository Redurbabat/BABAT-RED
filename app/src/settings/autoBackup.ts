import type { DB } from "../database/schema";
import { STORAGE_KEY, meldeExternenRestore } from "../database/store";

/* ============================================================
 * 🛟 Auto-Backup nach IndexedDB (PDF-Review: bester Punkt —
 * localStorage ist ~5 MB klein und kann korrupt werden/verloren
 * gehen; IndexedDB ist groß & getrennt). Beim App-Boot wird 1×/Tag
 * ein Snapshot der KOMPLETTEN DB in die eigene IDB `redOsAutoBackup`
 * geschrieben (rollierend, 7 Stände). BEWUSST keine Voll-Migration
 * (Regel 1: nie kaputt machen) — aber ein echtes Sicherheitsnetz
 * und das Fundament einer späteren IDB-Migration.
 * Tresor-Einträge bleiben chiffriert; der Master-Key ist nie in der DB.
 * ============================================================ */

const IDB_NAME = "redOsAutoBackup";
const STORE = "snapshots";
const MAX_STAENDE = 7;

export interface AutoSnapshot {
  datum: string;   // ISO-Tag (Key)
  zeit: string;    // ISO-Zeitstempel
  bytes: number;
  daten: string;   // JSON der kompletten DB
}

function oeffne(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) {
        req.result.createObjectStore(STORE, { keyPath: "datum" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function tx<T>(db: IDBDatabase, modus: IDBTransactionMode, arbeit: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, modus);
    const req = arbeit(t.objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

/** Alle Snapshots (neueste zuerst), ohne die großen Daten-Strings. */
export async function listeSnapshots(): Promise<Omit<AutoSnapshot, "daten">[]> {
  try {
    const db = await oeffne();
    const alle = await tx<AutoSnapshot[]>(db, "readonly", (s) => s.getAll() as IDBRequest<AutoSnapshot[]>);
    db.close();
    return alle
      .map(({ datum, zeit, bytes }) => ({ datum, zeit, bytes }))
      .sort((a, b) => b.datum.localeCompare(a.datum));
  } catch {
    return [];
  }
}

/** Boot-Hook: 1 Snapshot pro Tag, rollierend MAX_STAENDE. Idempotent, wirft nie. */
export async function sichereHeuteAutomatisch(): Promise<void> {
  try {
    const roh = localStorage.getItem(STORAGE_KEY);
    if (!roh || roh.length < 10) return; // nichts Sinnvolles zu sichern
    const heute = new Date().toISOString().slice(0, 10);
    const db = await oeffne();
    const vorhanden = await tx<AutoSnapshot | undefined>(db, "readonly", (s) => s.get(heute) as IDBRequest<AutoSnapshot | undefined>);
    if (!vorhanden) {
      await tx(db, "readwrite", (s) => s.put({ datum: heute, zeit: new Date().toISOString(), bytes: roh.length * 2, daten: roh }));
      // Rollieren: älteste über MAX_STAENDE löschen
      const alle = await tx<AutoSnapshot[]>(db, "readonly", (s) => s.getAll() as IDBRequest<AutoSnapshot[]>);
      const sortiert = alle.sort((a, b) => b.datum.localeCompare(a.datum));
      for (const alt of sortiert.slice(MAX_STAENDE)) {
        await tx(db, "readwrite", (s) => s.delete(alt.datum));
      }
    }
    db.close();
  } catch { /* Auto-Backup darf den Boot nie stören */ }
}

/** Erzwingt SOFORT einen Snapshot des aktuellen Stands unter eigenem Schlüssel
 * (z. B. als Sicherheitsnetz direkt vor einem Cloud-Restore — anders als der
 * Tages-Snapshot überschreibt das nie einen fremden Tag). Wirft nie. */
export async function sichereSnapshotJetzt(schluessel: string): Promise<void> {
  try {
    const roh = localStorage.getItem(STORAGE_KEY);
    if (!roh || roh.length < 10) return;
    const db = await oeffne();
    await tx(db, "readwrite", (s) => s.put({ datum: schluessel, zeit: new Date().toISOString(), bytes: roh.length * 2, daten: roh }));
    db.close();
  } catch { /* Sicherheitsnetz darf den Ablauf nie stören */ }
}

/** Stellt einen Snapshot in localStorage wieder her (Neuladen nötig).
 * VORHER wird der aktuelle Stand als heutiger Snapshot gesichert. */
export async function stelleSnapshotWiederHer(datum: string): Promise<boolean> {
  try {
    const db = await oeffne();
    const snap = await tx<AutoSnapshot | undefined>(db, "readonly", (s) => s.get(datum) as IDBRequest<AutoSnapshot | undefined>);
    if (!snap) { db.close(); return false; }
    const aktuell = localStorage.getItem(STORAGE_KEY);
    if (aktuell) {
      const heute = new Date().toISOString().slice(0, 10);
      await tx(db, "readwrite", (s) => s.put({ datum: heute, zeit: new Date().toISOString(), bytes: aktuell.length * 2, daten: aktuell }));
    }
    db.close();
    JSON.parse(snap.daten) as DB; // Validierung: muss parsebar sein
    localStorage.setItem(STORAGE_KEY, snap.daten);
    meldeExternenRestore(); // andere Tabs laden frisch; dieser Tab schreibt bis zum Reload nicht mehr
    return true;
  } catch {
    return false;
  }
}
