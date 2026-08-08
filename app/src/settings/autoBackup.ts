import { istDemoModus } from "../database/demoModus";
import {
  STORAGE_KEY,
  meldeExternenRestore,
  readStoredDb,
  schreibeDbPayloadBestaetigt,
  vollstaendigerPayload,
  type DbPayloadRevision,
} from "../database/store";
import { loescheMarkerFuerEingefrorene } from "../database/eingefroreneBereiche";
import { leseBackupText } from "../database/backupEnvelope";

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
const MAX_TAGES_STAENDE = 7;
const MAX_VOR_STAENDE = 20;

export interface AutoSnapshot {
  datum: string;   // ISO-Tag (Key)
  zeit: string;    // ISO-Zeitstempel
  bytes: number;
  daten: string;   // JSON der kompletten DB
}

export type SnapshotSicherungsErgebnis =
  | { ok: true; revision: DbPayloadRevision }
  | { ok: false };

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
    let req: IDBRequest<T> | undefined;
    let ergebnis!: T;

    t.oncomplete = () => resolve(ergebnis);
    t.onerror = () => reject(t.error ?? req?.error ?? new Error("IndexedDB-Transaktion fehlgeschlagen."));
    t.onabort = () => reject(t.error ?? req?.error ?? new Error("IndexedDB-Transaktion abgebrochen."));

    try {
      req = arbeit(t.objectStore(STORE));
      req.onsuccess = () => { ergebnis = req!.result; };
    } catch (fehler) {
      try { t.abort(); } catch { /* bereits beendet */ }
      reject(fehler);
    }
  });
}

function schliesse(db: IDBDatabase | undefined): void {
  try { db?.close(); } catch { /* Schließen darf den ursprünglichen Fehler nicht verdecken. */ }
}

function neuesteZuerst(a: Pick<AutoSnapshot, "datum" | "zeit">, b: Pick<AutoSnapshot, "datum" | "zeit">): number {
  return b.zeit.localeCompare(a.zeit) || b.datum.localeCompare(a.datum);
}

function istTagesSnapshot(snapshot: AutoSnapshot): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(snapshot.datum);
}

function istVorSnapshot(snapshot: AutoSnapshot): boolean {
  return snapshot.datum.startsWith("vor-");
}

async function rolleSnapshots(db: IDBDatabase): Promise<void> {
  const alle = await tx<AutoSnapshot[]>(db, "readonly", (s) => s.getAll() as IDBRequest<AutoSnapshot[]>);
  const zuLoeschen = [
    ...alle.filter(istTagesSnapshot).sort(neuesteZuerst).slice(MAX_TAGES_STAENDE),
    ...alle.filter(istVorSnapshot).sort(neuesteZuerst).slice(MAX_VOR_STAENDE),
  ];
  for (const alt of zuLoeschen) {
    await tx(db, "readwrite", (s) => s.delete(alt.datum));
  }
}

function restoreVorsicherungsKey(): string {
  const zufall = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
  return `vor-snapshot-restore-${new Date().toISOString()}-${zufall}`;
}

/** Alle Snapshots (neueste zuerst), ohne die großen Daten-Strings. */
export async function listeSnapshots(): Promise<Omit<AutoSnapshot, "daten">[]> {
  let db: IDBDatabase | undefined;
  try {
    db = await oeffne();
    const alle = await tx<AutoSnapshot[]>(db, "readonly", (s) => s.getAll() as IDBRequest<AutoSnapshot[]>);
    return alle
      .map(({ datum, zeit, bytes }) => ({ datum, zeit, bytes }))
      .sort(neuesteZuerst);
  } catch {
    return [];
  } finally {
    schliesse(db);
  }
}

/** Boot-Hook: 1 Snapshot pro Tag, rollierend MAX_TAGES_STAENDE. Idempotent, wirft nie. */
export async function sichereHeuteAutomatisch(): Promise<void> {
  // Im Demo-Modus nichts sichern: Beispieldaten gehoeren in kein Backup.
  if (istDemoModus()) return;
  let db: IDBDatabase | undefined;
  try {
    // Nr. 39: Der KOMPLETTE Stand, nicht der eingefrorene aus localStorage —
    // sonst fehlte in der Sicherung alles, was seit der Migration dazukam.
    if (!localStorage.getItem(STORAGE_KEY)) return; // frische App: nichts zu sichern
    const roh = vollstaendigerPayload();
    if (!roh || roh.length < 10) return;
    const heute = new Date().toISOString().slice(0, 10);
    db = await oeffne();
    const vorhanden = await tx<AutoSnapshot | undefined>(db, "readonly", (s) => s.get(heute) as IDBRequest<AutoSnapshot | undefined>);
    if (!vorhanden) {
      await tx(db, "readwrite", (s) => s.put({ datum: heute, zeit: new Date().toISOString(), bytes: roh.length * 2, daten: roh }));
    }
    await rolleSnapshots(db);
  } catch { /* Auto-Backup darf den Boot nie stören */ } finally {
    schliesse(db);
  }
}

/** Erzwingt SOFORT einen Snapshot des aktuellen Stands unter eigenem Schlüssel
 * (z. B. als Sicherheitsnetz direkt vor einem Cloud-Restore — anders als der
 * Tages-Snapshot überschreibt das nie einen fremden Tag).
 * `false` bedeutet: Ein vorhandener Stand konnte nicht sicher abgelegt werden. */
export async function sichereSnapshotMitRevisionJetzt(
  schluessel: string,
): Promise<SnapshotSicherungsErgebnis> {
  let db: IDBDatabase | undefined;
  try {
    // Revision MUSS der localStorage-Stand sein (darauf prüft das Schreib-Gate);
    // gesichert wird dagegen der vollständige Stand (Nr. 39).
    const revision: DbPayloadRevision = { payload: localStorage.getItem(STORAGE_KEY) };
    const roh = revision.payload ? vollstaendigerPayload() : null;
    if (!roh || roh.length < 10) {
      return { ok: true, revision }; // frische App: nichts zu schützen
    }
    db = await oeffne();
    await tx(db, "readwrite", (s) => s.put({ datum: schluessel, zeit: new Date().toISOString(), bytes: roh.length * 2, daten: roh }));
    await rolleSnapshots(db);
    return { ok: true, revision };
  } catch {
    return { ok: false };
  } finally {
    schliesse(db);
  }
}

/** Rückwärtskompatibles Boolean-Gate für bestehende Aufrufer. */
export async function sichereSnapshotJetzt(schluessel: string): Promise<boolean> {
  return (await sichereSnapshotMitRevisionJetzt(schluessel)).ok;
}

/** Stellt einen Snapshot in localStorage wieder her (Neuladen nötig).
 * VORHER wird der aktuelle Stand unter einem eindeutigen Vollzeit-Key gesichert. */
export async function stelleSnapshotWiederHer(datum: string): Promise<boolean> {
  let db: IDBDatabase | undefined;
  try {
    db = await oeffne();
    const snap = await tx<AutoSnapshot | undefined>(db, "readonly", (s) => s.get(datum) as IDBRequest<AutoSnapshot | undefined>);
    if (!snap) return false;
    // IndexedDB ist eine Persistenzgrenze, kein Vertrauensanker: Alte,
    // beschädigte oder fremd beschriebene Objektwerte dürfen weder als DB
    // geschrieben noch durch eine Vorsicherung wie ein Restore behandelt
    // werden. Die Prüfung erfolgt vor jeder Mutation.
    const gelesen = leseBackupText(snap.daten);
    if (!gelesen.ok) return false;
    const aktuell = localStorage.getItem(STORAGE_KEY);
    const revision: DbPayloadRevision = { payload: aktuell };
    if (aktuell) {
      const vollstaendig = vollstaendigerPayload();
      await tx(db, "readwrite", (s) => s.put({
        datum: restoreVorsicherungsKey(),
        zeit: new Date().toISOString(),
        bytes: vollstaendig.length * 2,
        daten: vollstaendig,
      }));
      await rolleSnapshots(db);
    }
    const normalisiert = readStoredDb(JSON.stringify(gelesen.backup.daten));
    // Nr. 39: Der zurückgespielte Stand ist ab jetzt massgeblich. Bleiben die
    // Marker stehen, überschreibt der Start-Schritt ihn wieder mit dem Inhalt
    // aus IndexedDB — die Wiederherstellung wäre wirkungslos.
    const payload = loescheMarkerFuerEingefrorene(JSON.stringify(normalisiert));
    if (!schreibeDbPayloadBestaetigt(payload, revision)) {
      return false;
    }
    meldeExternenRestore(); // andere Tabs laden frisch; dieser Tab schreibt bis zum Reload nicht mehr
    return true;
  } catch {
    return false;
  } finally {
    schliesse(db);
  }
}
