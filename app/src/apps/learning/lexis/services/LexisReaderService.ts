/* 📖 RED Lexis Reader — Bibliothek mit TXT/EPUB, Wörter antippen →
 * Sofortnachschlagen (Bereich 4 „Lesen" der Nutzer-Vision). Muster
 * Dokumente: Roh-Text als Blob in eigener IndexedDB, nur Metadaten in der
 * normalen DB (localStorage-schonend). PDF ist bewusst NICHT enthalten —
 * echtes PDF-Parsen braucht eine Bibliothek (pdfjs-dist); das ist als
 * Ausbaustufe dokumentiert statt vorgetäuscht. */

import type { DB, LexisBuch } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { lex, leseLexis } from "./LexisService";
import { basisLexikonSync, sucheBasis } from "./LexikonService";
import type { LexikonEintrag } from "./LexikonService";
import { epubZuText } from "./epubZip";

const IDB_NAME = "babatred-lexis-reader";
const IDB_STORE = "texte";

/** grobe Zeichen-je-Wort-Annahme — position ist ein ZEICHEN-Offset,
 * woerterGesamt eine WORT-Zahl. Für Fortschritt/Abschluss umrechnen. */
export const ZEICHEN_PRO_WORT = 6;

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

async function speichereText(id: string, text: string): Promise<void> {
  const store = await idbTx("readwrite");
  return new Promise((resolve, reject) => {
    const req = store.put(text, id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function leseBuchText(id: string): Promise<string | null> {
  const store = await idbTx("readonly");
  return new Promise((resolve, reject) => {
    const req = store.get(id);
    req.onsuccess = () => resolve((req.result as string) ?? null);
    req.onerror = () => reject(req.error);
  });
}

async function loescheText(id: string): Promise<void> {
  const store = await idbTx("readwrite");
  return new Promise((resolve, reject) => {
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

const WORTZAHL = (t: string) => (t.match(/\p{L}[\p{L}\p{M}'-]*/gu) ?? []).length;

/** Datei importieren (.txt oder .epub) — extrahiert Text, legt Metadaten
 * an, speichert den Roh-Text separat in IndexedDB. Wirft bei unbekanntem
 * Format oder leerem Ergebnis (Fehlermeldung landet im UI-Toast). */
export async function importiereBuch(datei: File, sprache: string): Promise<(db: DB) => void> {
  const name = datei.name.toLowerCase();
  let text: string;
  let format: LexisBuch["format"];
  if (name.endsWith(".epub")) {
    format = "epub";
    text = (await epubZuText(datei)).text;
  } else if (name.endsWith(".txt")) {
    format = "txt";
    text = await datei.text();
  } else {
    throw new Error("Nur .txt oder .epub werden unterstützt.");
  }
  text = text.trim();
  if (!text) throw new Error("Aus der Datei konnte kein Text gelesen werden.");
  const id = uid();
  await speichereText(id, text);
  const buch: LexisBuch = {
    id, titel: datei.name.replace(/\.(txt|epub)$/i, ""), format, sprache,
    hinzugefuegt: new Date().toISOString(), woerterGesamt: WORTZAHL(text), position: 0,
  };
  return (db: DB) => {
    const l = lex(db);
    if (!Array.isArray(l.buecher)) l.buecher = [];
    l.buecher.unshift(buch);
  };
}

export function leseBuecher(db: DB, sprache?: string): LexisBuch[] {
  const l = leseLexis(db);
  return (l.buecher ?? []).filter((b) => !sprache || b.sprache === sprache);
}

export function setzeLesePosition(buchId: string, position: number) {
  return (db: DB) => {
    const b = lex(db).buecher?.find((x) => x.id === buchId);
    if (!b) return;
    b.position = position;
    b.zuletztGelesen = new Date().toISOString();
    // position ist ein ZEICHEN-Offset → gegen die geschätzte Zeichen-Gesamtzahl
    // messen (nicht gegen die Wortzahl), sonst gilt das Buch nach ~1/6 als fertig.
    if (b.woerterGesamt > 0 && position >= b.woerterGesamt * ZEICHEN_PRO_WORT * 0.97) b.abgeschlossen = true;
  };
}

export function loescheBuch(buchId: string) {
  return (db: DB) => {
    const l = lex(db);
    if (!l.buecher) return;
    l.buecher = l.buecher.filter((b) => b.id !== buchId);
    void loescheText(buchId);
  };
}

/** Nachschlage-Ergebnis für ein angetipptes Wort: eigenes Wörterbuch hat
 * Vorrang (persönliche Übersetzung), sonst Basis-Lexikon (exakt, dann
 * bester Treffer). null = nirgends gefunden. */
export type ReaderTreffer =
  | { quelle: "eigen"; wort: string; uebers: string }
  | { quelle: "basis"; eintrag: LexikonEintrag };

export function schlageWortNach(db: DB, wortRoh: string, sprache: string): ReaderTreffer | null {
  const wort = wortRoh.trim();
  if (!wort) return null;
  const norm = (s: string) => s.toLowerCase().normalize("NFC");
  const eigene = leseLexis(db).sprachen[sprache]?.woerter ?? [];
  const eigenTreffer = eigene.find((w) => norm(w.wort) === norm(wort));
  if (eigenTreffer) return { quelle: "eigen", wort: eigenTreffer.wort, uebers: eigenTreffer.uebers };
  const basis = basisLexikonSync("ku");
  if (basis) {
    const exakt = basis.eintraege.find((e) => norm(e.w) === norm(wort));
    if (exakt) return { quelle: "basis", eintrag: exakt };
  }
  const treffer = sucheBasis("ku", wort, 1);
  return treffer[0] ? { quelle: "basis", eintrag: treffer[0] } : null;
}
