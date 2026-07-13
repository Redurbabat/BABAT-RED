/* 🎙 RED Lexis Sprechtrainer — eigene Aufnahme via MediaRecorder, Blob in
 * eigener IndexedDB (Muster LexisReaderService: Metadaten in der normalen
 * DB, Roh-Daten separat, localStorage-schonend). KEINE automatische
 * Aussprache-Bewertung — das bräuchte ein Server-Sprachmodell, das es hier
 * bewusst nicht gibt (local-first, kein Server). Nur Aufnahme + Wiedergabe
 * zum Selbst-Vergleich mit der TTS-Referenz aus AudioService.ts. */

import type { DB, LexisAufnahme } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { lex, leseLexis } from "./LexisService";

const IDB_NAME = "babatred-lexis-sprechen";
const IDB_STORE = "aufnahmen";
const MAX_AUFNAHMEN = 100;

function openIdb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbTx(mode: IDBTransactionMode): Promise<IDBObjectStore> {
  const db = await openIdb();
  return db.transaction(IDB_STORE, mode).objectStore(IDB_STORE);
}

export async function speichereAufnahme(id: string, blob: Blob): Promise<void> {
  const store = await idbTx("readwrite");
  return new Promise((resolve, reject) => {
    const req = store.put(blob, id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function ladeAufnahme(id: string): Promise<Blob | null> {
  const store = await idbTx("readonly");
  return new Promise((resolve, reject) => {
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as Blob) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function loescheAufnahmeBlob(id: string): Promise<void> {
  const store = await idbTx("readwrite");
  return new Promise((resolve, reject) => {
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export function leseAufnahmen(db: DB): LexisAufnahme[] {
  return leseLexis(db).aufnahmen ?? [];
}

/** Legt die Metadaten an — der Blob wurde bereits vorher per
 * `speichereAufnahme(id, blob)` in IndexedDB abgelegt. */
export function merkeAufnahme(id: string, bezug: string) {
  return (db: DB) => {
    const l = lex(db);
    if (!Array.isArray(l.aufnahmen)) l.aufnahmen = [];
    const eintrag: LexisAufnahme = { id, bezug, erstellt: new Date().toISOString() };
    l.aufnahmen.unshift(eintrag);
    if (l.aufnahmen.length > MAX_AUFNAHMEN) {
      const zuVerwerfen = l.aufnahmen.splice(MAX_AUFNAHMEN);
      for (const alt of zuVerwerfen) void loescheAufnahmeBlob(alt.id);
    }
  };
}

export function loescheAufnahme(id: string) {
  return (db: DB) => {
    const l = lex(db);
    if (!l.aufnahmen) return;
    l.aufnahmen = l.aufnahmen.filter((a) => a.id !== id);
    void loescheAufnahmeBlob(id);
  };
}

export function neueAufnahmeId(): string {
  return uid();
}

/** Ob der Browser Mikrofonaufnahme technisch unterstützt (API vorhanden) —
 * sagt nichts über die tatsächliche Nutzer-Freigabe aus, die kommt erst
 * beim `getUserMedia`-Aufruf selbst. */
export function aufnahmeVerfuegbar(): boolean {
  return typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined";
}

export type Rekorder = {
  stop: () => Promise<Blob>;
  abbrechen: () => void;
};

/** Startet eine Aufnahme über MediaRecorder. Wirft bei verweigerter/
 * fehlender Mikrofon-Freigabe (Aufrufer fängt das für die Fehlermeldung ab). */
export async function starteAufnahme(): Promise<Rekorder> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
  const stoppen = () => stream.getTracks().forEach((t) => t.stop());

  recorder.start();

  return {
    stop: () => new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        stoppen();
        resolve(new Blob(chunks, { type: recorder.mimeType || "audio/webm" }));
      };
      recorder.stop();
    }),
    abbrechen: () => {
      if (recorder.state !== "inactive") recorder.stop();
      stoppen();
    },
  };
}
