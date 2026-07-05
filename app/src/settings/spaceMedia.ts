import { useSyncExternalStore } from "react";
import type { SpaceId } from "../app/redOsSpaces";

/* ============================================================
 * 🖼️ Space-Medien — eigene Bild-/Video-Hintergründe pro Space.
 * Der Nutzer wählt in den Einstellungen (Design & Look) pro Space ein
 * Bild oder Video von seinem Gerät. Gespeichert wird der Blob NUR
 * LOKAL in IndexedDB (nie localStorage — zu groß, nie Cloud/GitHub).
 * Zur Laufzeit werden Object-URLs erzeugt; ein kleiner reaktiver Store
 * (useSyncExternalStore) versorgt Shell + Einstellungen.
 * Grenzen: Bild ≤ 10 MB, Video ≤ 80 MB — ehrliche Fehlermeldung statt
 * stillem Abschneiden.
 * ============================================================ */

export type MedienTyp = "bild" | "video";

export type SpaceMedium = {
  typ: MedienTyp;
  name: string;
  /** Object-URL für <img>/<video> — lebt nur für die Session. */
  url: string;
  groesse: number;
};

const DB_NAME = "redOsMedienBg";
const STORE = "hintergruende";

export const MAX_BILD_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 80 * 1024 * 1024;

type Gespeichert = { typ: MedienTyp; name: string; blob: Blob };

function oeffneDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let medien: ReadonlyMap<SpaceId, SpaceMedium> = new Map();
const listeners = new Set<() => void>();
let geladen = false;

function melde() {
  listeners.forEach((l) => l());
}

function ersetze(mutator: (m: Map<SpaceId, SpaceMedium>) => void) {
  const next = new Map(medien);
  mutator(next);
  medien = next;
  melde();
}

/** Alle gespeicherten Hintergründe einmalig laden (Object-URLs erzeugen). */
async function ladeAlle() {
  if (geladen) return;
  geladen = true;
  try {
    const db = await oeffneDb();
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const keysReq = store.getAllKeys();
    const valsReq = store.getAll();
    await new Promise<void>((resolve) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    });
    const keys = (keysReq.result || []) as SpaceId[];
    const vals = (valsReq.result || []) as Gespeichert[];
    if (keys.length) {
      ersetze((m) => {
        keys.forEach((k, i) => {
          const v = vals[i];
          if (v?.blob) m.set(k, { typ: v.typ, name: v.name, url: URL.createObjectURL(v.blob), groesse: v.blob.size });
        });
      });
    }
    db.close();
  } catch {
    /* IndexedDB blockiert (z. B. Privatmodus) — dann eben ohne Medien-Hintergründe */
  }
}

/** Hintergrund für einen Space setzen. Wirft mit verständlicher Meldung. */
export async function setzeSpaceMedium(spaceId: SpaceId, datei: File): Promise<void> {
  const typ: MedienTyp | null = datei.type.startsWith("image/") ? "bild" : datei.type.startsWith("video/") ? "video" : null;
  if (!typ) throw new Error("Bitte ein Bild oder Video wählen (z. B. JPG, PNG, WebP, MP4, WebM).");
  const max = typ === "bild" ? MAX_BILD_BYTES : MAX_VIDEO_BYTES;
  if (datei.size > max) {
    throw new Error(`Datei zu groß (${(datei.size / 1048576).toFixed(1)} MB). Maximal ${Math.round(max / 1048576)} MB für ${typ === "bild" ? "Bilder" : "Videos"}.`);
  }
  const db = await oeffneDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({ typ, name: datei.name, blob: datei } satisfies Gespeichert, spaceId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  const alt = medien.get(spaceId);
  if (alt) URL.revokeObjectURL(alt.url);
  ersetze((m) => m.set(spaceId, { typ, name: datei.name, url: URL.createObjectURL(datei), groesse: datei.size }));
}

/** Hintergrund eines Space entfernen. */
export async function entferneSpaceMedium(spaceId: SpaceId): Promise<void> {
  try {
    const db = await oeffneDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(spaceId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    /* s. o. */
  }
  const alt = medien.get(spaceId);
  if (alt) URL.revokeObjectURL(alt.url);
  ersetze((m) => m.delete(spaceId));
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  void ladeAlle();
  return () => listeners.delete(fn);
}

function getSnapshot() {
  return medien;
}

/** Reaktiv: alle Space-Hintergründe (Map spaceId → Medium). */
export function useSpaceMedien(): ReadonlyMap<SpaceId, SpaceMedium> {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
