import type { DB } from "../../../../database/schema";
import { STORAGE_KEY } from "../../../../database/store";
import { iso } from "../../../../utils/date";
import { leseFehlerLog } from "../../fehlerlog/services/FehlerLogService";

/* ============================================================
 * 📊 RED System — Diagnose-Kern (Team Control, Seite B).
 * Alles wird LOKAL im Browser gemessen — kein externer Dienst,
 * keine KI. Reine Ableitungen aus performance/navigator/DB +
 * Fehler-Log. Die View (RedSystem.tsx) ruft diese Helfer und
 * zeichnet die Panels. Kein neuer DB-State.
 * ============================================================ */

/* ---------- Speicher ---------- */
export interface SpeicherInfo {
  heapMB?: number;         // JS-Heap (nur Chromium: performance.memory)
  heapLimitMB?: number;
  dbBytes: number;         // localStorage-Größe der Haupt-DB
  lsBytes: number;         // localStorage gesamt
  quotaUsageMB?: number;   // navigator.storage.estimate (inkl. IndexedDB)
  quotaTotalMB?: number;
}

export function localStorageBytes(): { total: number; db: number } {
  let total = 0, db = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      const bytes = (localStorage.getItem(k) ?? "").length * 2; // UTF-16 ≈ 2 B/Zeichen
      total += bytes;
      if (k === STORAGE_KEY) db = bytes;
    }
  } catch { /* egal */ }
  return { total, db };
}

interface PerfMemory { usedJSHeapSize: number; jsHeapSizeLimit: number }

export async function leseSpeicher(): Promise<SpeicherInfo> {
  const { total, db } = localStorageBytes();
  const info: SpeicherInfo = { dbBytes: db, lsBytes: total };
  const mem = (performance as unknown as { memory?: PerfMemory }).memory;
  if (mem) {
    info.heapMB = mem.usedJSHeapSize / 1048576;
    info.heapLimitMB = mem.jsHeapSizeLimit / 1048576;
  }
  try {
    const est = await navigator.storage?.estimate?.();
    if (est?.usage !== undefined && est?.quota !== undefined) {
      info.quotaUsageMB = est.usage / 1048576;
      info.quotaTotalMB = est.quota / 1048576;
    }
  } catch { /* egal */ }
  return info;
}

/* ---------- Ladezeiten (Navigation Timing) ---------- */
export interface LadeZeiten { domReady?: number; voll?: number; antwort?: number }

export function leseLadeZeiten(): LadeZeiten {
  try {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (!nav) return {};
    return {
      antwort: Math.max(0, Math.round(nav.responseEnd - nav.requestStart)),
      domReady: Math.max(0, Math.round(nav.domContentLoadedEventEnd - nav.startTime)),
      voll: Math.max(0, Math.round(nav.loadEventEnd - nav.startTime)),
    };
  } catch { return {}; }
}

/* ---------- Netzwerk ---------- */
export interface NetzInfo { online: boolean; typ?: string; downlink?: number }

interface NetConn { effectiveType?: string; downlink?: number }
export function leseNetz(): NetzInfo {
  const c = (navigator as unknown as { connection?: NetConn }).connection;
  return { online: navigator.onLine, typ: c?.effectiveType, downlink: c?.downlink };
}

/* ---------- Akku ---------- */
export interface AkkuInfo { level: number; laedt: boolean }
interface BatteryLike { level: number; charging: boolean; addEventListener?: (t: string, f: () => void) => void }

export async function leseAkku(): Promise<AkkuInfo | null> {
  try {
    const gb = (navigator as unknown as { getBattery?: () => Promise<BatteryLike> }).getBattery;
    if (!gb) return null;
    const b = await gb.call(navigator);
    return { level: b.level, laedt: b.charging };
  } catch { return null; }
}

/* ---------- Geräte-Info ---------- */
export interface GeraetInfo { browser: string; os: string; ramGB?: number; kerne?: number; ua: string }

export function leseGeraet(): GeraetInfo {
  const ua = navigator.userAgent;
  const browser =
    /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" :
    /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" :
    /Safari\//.test(ua) ? "Safari" : "Browser";
  const os =
    /Android/.test(ua) ? "Android" : /iPhone|iPad|iPod/.test(ua) ? "iOS" :
    /Windows/.test(ua) ? "Windows" : /Mac OS X|Macintosh/.test(ua) ? "macOS" :
    /Linux/.test(ua) ? "Linux" : "System";
  return {
    browser, os, ua,
    ramGB: (navigator as unknown as { deviceMemory?: number }).deviceMemory,
    kerne: navigator.hardwareConcurrency,
  };
}

/* ---------- Modul-Ampel ---------- */
export type Ampel = "gruen" | "gelb" | "rot";
export interface ModulStatus { id: string; label: string; ico: string; ampel: Ampel; info: string; anzahl: number }

/** Sicheres Zählen: eine kaputte (nicht-Array) Struktur wird ROT statt Crash. */
function zaehle(fn: () => number): { n: number; ok: boolean } {
  try { return { n: fn(), ok: true }; } catch { return { n: 0, ok: false }; }
}

export function modulAmpeln(db: DB): ModulStatus[] {
  const red = db.redOs;
  const bauen = (id: string, label: string, ico: string, fn: () => number, leerText: string, vollText: (n: number) => string): ModulStatus => {
    const { n, ok } = zaehle(fn);
    const ampel: Ampel = !ok ? "rot" : n === 0 ? "gelb" : "gruen";
    return { id, label, ico, ampel, anzahl: n, info: !ok ? "Struktur-Problem" : n === 0 ? leerText : vollText(n) };
  };
  const lexisWoerter = () => Object.values(red?.lexis?.sprachen ?? {}).reduce((a, sp) => a + (sp?.woerter?.length ?? 0), 0);
  return [
    bauen("learning", "Learning", "🎓", () => (db.flashcards || []).length + lexisWoerter(), "Noch nichts gelernt", (n) => `${n} Karten & Wörter`),
    bauen("brain", "Brain", "🧠", () => (red?.notizen || []).filter((x) => !x.vorlage).length, "Keine Notizen", (n) => `${n} Notizen`),
    bauen("finance", "Finance", "💰", () => (db.finanzen?.eintraege || []).length, "Keine Buchungen", (n) => `${n} Buchungen`),
    bauen("projects", "Projects", "📌", () => (db.ziele || []).length + (db.kalender || []).length, "Nichts geplant", (n) => `${n} Ziele & Termine`),
    bauen("health", "Health", "❤️", () => (db.gewohnheiten || []).length, "Keine Gewohnheiten", (n) => `${n} Gewohnheiten`),
    bauen("ai", "AI Council", "🤖", () => (red?.chats || []).length, "Kein Chat", (n) => `${n} Chats`),
    bauen("music", "Musik", "🎵", () => (red?.music?.klangVerlauf || []).length, "Noch nichts gehört", (n) => `${n} Klang-Sitzungen`),
    bauen("kalender", "Kalender", "📅", () => (db.kalender || []).length, "Leer", (n) => `${n} Termine`),
  ];
}

/* ---------- Daten-Integrität ---------- */
export interface IntegritaetsFund { art: string; text: string; anzahl: number; reparierbar: boolean }

export function pruefeIntegritaet(db: DB): IntegritaetsFund[] {
  const funde: IntegritaetsFund[] = [];
  const dupById = (arr: { id?: string }[] | undefined, label: string) => {
    if (!Array.isArray(arr)) return;
    const seen = new Set<string>(); let dup = 0;
    for (const x of arr) { if (!x?.id) continue; if (seen.has(x.id)) dup++; else seen.add(x.id); }
    if (dup > 0) funde.push({ art: "duplikat", text: `${label}: doppelte IDs`, anzahl: dup, reparierbar: true });
  };
  dupById(db.finanzen?.eintraege, "Finanzen");
  dupById(db.ziele, "Ziele");
  dupById(db.kalender, "Kalender");
  dupById(db.redOs?.notizen, "Notizen");

  // Verwaiste Finanz-Buchungen: kontoId zeigt auf ein nicht existierendes Konto.
  try {
    const konten = new Set((db.finanzen?.konten || []).map((k) => k.id));
    const verwaist = (db.finanzen?.eintraege || []).filter((e) => e.kontoId && !konten.has(e.kontoId)).length;
    if (verwaist > 0) funde.push({ art: "verwaist", text: "Buchungen mit unbekanntem Konto", anzahl: verwaist, reparierbar: true });
  } catch { /* egal */ }

  // Doppelte Flashcards (gleiche Vorderseite, konservativ) — NICHT auto-reparierbar
  // (welche Karte behalten ist Nutzer-Entscheidung; nur als Hinweis).
  try {
    const seen = new Set<string>(); let dup = 0;
    for (const c of db.flashcards || []) {
      const key = (c.front || "").trim().toLowerCase();
      if (!key) continue;
      if (seen.has(key)) dup++; else seen.add(key);
    }
    if (dup > 0) funde.push({ art: "duplikat", text: "Flashcards: gleiche Vorderseite", anzahl: dup, reparierbar: false });
  } catch { /* egal */ }

  return funde;
}

/** #54 Auto-Reparatur: entfernt echte Doppel-IDs (behält den ERSTEN Eintrag) und
 * macht verwaiste Buchungen konto-los (Buchung bleibt erhalten). Löscht NIE
 * inhaltlich verschiedene Daten. Gibt einen DB-Mutator zurück. */
export function repariereIntegritaet(): (db: DB) => void {
  const dedupe = <T extends { id?: string }>(arr: T[] | undefined): T[] | undefined => {
    if (!Array.isArray(arr)) return arr;
    const seen = new Set<string>();
    return arr.filter((x) => { if (!x?.id) return true; if (seen.has(x.id)) return false; seen.add(x.id); return true; });
  };
  return (db: DB) => {
    if (db.finanzen?.eintraege) db.finanzen.eintraege = dedupe(db.finanzen.eintraege)!;
    if (db.ziele) db.ziele = dedupe(db.ziele)!;
    if (db.kalender) db.kalender = dedupe(db.kalender)!;
    if (db.redOs?.notizen) db.redOs.notizen = dedupe(db.redOs.notizen)!;
    // verwaiste kontoId leeren (Buchung bleibt, wird nur konto-los)
    if (db.finanzen?.eintraege && db.finanzen?.konten) {
      const konten = new Set(db.finanzen.konten.map((k) => k.id));
      for (const e of db.finanzen.eintraege) if (e.kontoId && !konten.has(e.kontoId)) e.kontoId = undefined;
    }
  };
}

/* ---------- Ein-Klick-Systemcheck ---------- */
export interface CheckZeile { status: Ampel; text: string }
export interface SystemBericht { gruen: number; gelb: number; rot: number; zeilen: CheckZeile[]; kurz: string; score: number }

export async function systemCheck(db: DB, fps: number): Promise<SystemBericht> {
  const zeilen: CheckZeile[] = [];
  const add = (status: Ampel, text: string) => zeilen.push({ status, text });

  // FPS
  if (fps <= 0) add("gelb", "FPS noch nicht gemessen");
  else if (fps < 30) add("rot", `Niedrige Bildrate: ${fps} FPS — 3D/Animation reduzieren`);
  else if (fps < 50) add("gelb", `Bildrate ${fps} FPS — leicht ruckelig`);
  else add("gruen", `Flüssig: ${fps} FPS`);

  // Speicher
  const sp = await leseSpeicher();
  const dbMB = sp.dbBytes / 1048576;
  if (dbMB > 3.5) add("rot", `Datenbank ${dbMB.toFixed(1)} MB — kritisch (Limit ~5 MB), Backup machen`);
  else if (dbMB > 2) add("gelb", `Datenbank ${dbMB.toFixed(1)} MB — wird voller`);
  else add("gruen", `Datenbank ${dbMB.toFixed(2)} MB — im grünen Bereich`);
  if (sp.quotaUsageMB !== undefined && sp.quotaTotalMB) {
    const p = (sp.quotaUsageMB / sp.quotaTotalMB) * 100;
    if (p > 80) add("rot", `Browser-Speicher ${p.toFixed(0)} % voll`);
    else if (p > 60) add("gelb", `Browser-Speicher ${p.toFixed(0)} % belegt`);
  }

  // Fehler-Log (letzte 24 h)
  const grenze = Date.now() - 86_400_000;
  const fehler = leseFehlerLog().filter((f) => Date.parse(f.zeit) > grenze).length;
  if (fehler > 5) add("rot", `${fehler} Fehler in 24 h — Fehler-Log prüfen`);
  else if (fehler > 0) add("gelb", `${fehler} Fehler in den letzten 24 h`);
  else add("gruen", "Keine Fehler in 24 h");

  // Integrität
  const funde = pruefeIntegritaet(db);
  if (funde.length) add("gelb", `${funde.reduce((a, f) => a + f.anzahl, 0)} Integritäts-Auffälligkeiten (Duplikate/verwaist)`);
  else add("gruen", "Daten-Integrität sauber");

  // Backup-Alter
  const lb = db.settings?.lastBackup;
  const alter = lb ? (Date.now() - Date.parse(lb)) / 86_400_000 : Infinity;
  if (!Number.isFinite(alter)) add("gelb", "Noch kein Backup erstellt");
  else if (alter >= 7) add("gelb", `Letztes Backup vor ${Math.round(alter)} Tagen`);
  else add("gruen", "Backup aktuell");

  // Modul-Ampeln (rote zählen als Problem)
  const rot = modulAmpeln(db).filter((m) => m.ampel === "rot");
  if (rot.length) add("rot", `${rot.length} Modul(e) mit Struktur-Problem`);
  else add("gruen", "Alle Module strukturell ok");

  const gruen = zeilen.filter((z) => z.status === "gruen").length;
  const gelb = zeilen.filter((z) => z.status === "gelb").length;
  const rotN = zeilen.filter((z) => z.status === "rot").length;
  const kurz = `${gruen} grün` + (gelb ? `, ${gelb} Warnung${gelb === 1 ? "" : "en"}` : "") + (rotN ? `, ${rotN} kritisch` : "");
  // 🩺 Health-Score 0–100 (#55): grün = voll, gelb = halb, rot = 0.
  const score = zeilen.length ? Math.round((100 * (gruen + gelb * 0.5)) / zeilen.length) : 100;
  return { gruen, gelb, rot: rotN, zeilen, kurz, score };
}

/* ---------- Check-Historie & Trend (#97/#56) ---------- */
const VERLAUF_KEY = "redOs.systemCheckVerlauf";
const VERLAUF_CAP = 30;
export interface CheckVerlaufEintrag { zeit: string; score: number; gruen: number; gelb: number; rot: number }

export function leseCheckVerlauf(): CheckVerlaufEintrag[] {
  try {
    const raw = localStorage.getItem(VERLAUF_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

/** Neusten Check vorne einreihen (Kappe 30). Gibt die aktualisierte Liste zurück. */
export function merkeCheck(b: SystemBericht): CheckVerlaufEintrag[] {
  const eintrag: CheckVerlaufEintrag = { zeit: new Date().toISOString(), score: b.score, gruen: b.gruen, gelb: b.gelb, rot: b.rot };
  const liste = [eintrag, ...leseCheckVerlauf()].slice(0, VERLAUF_CAP);
  try { localStorage.setItem(VERLAUF_KEY, JSON.stringify(liste)); } catch { /* egal */ }
  return liste;
}

/* ---------- Report-Export ---------- */
export async function baueReport(db: DB, fps: number): Promise<Record<string, unknown>> {
  const [sp, akku, bericht] = await Promise.all([leseSpeicher(), leseAkku(), systemCheck(db, fps)]);
  return {
    typ: "red-system-report",
    zeit: new Date().toISOString(),
    fps,
    geraet: leseGeraet(),
    netz: leseNetz(),
    akku,
    speicher: sp,
    ladezeiten: leseLadeZeiten(),
    module: modulAmpeln(db).map((m) => ({ id: m.id, ampel: m.ampel, anzahl: m.anzahl, info: m.info })),
    integritaet: pruefeIntegritaet(db),
    check: bericht,
    fehlerAnzahl: leseFehlerLog().length,
  };
}

/* ---------- Datenwachstum (#63) + Leak-Hinweis (#52) ---------- */
const WACHSTUM_KEY = "redOs.speicherVerlauf";
const WACHSTUM_CAP = 30;
export interface SpeicherProbe { tag: string; dbKB: number }

export function leseSpeicherVerlauf(): SpeicherProbe[] {
  try {
    const raw = localStorage.getItem(WACHSTUM_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch { return []; }
}

/** 1 Probe/Tag (lokale Tagesgrenze): heutigen Wert setzen/ersetzen, Kappe 30. */
export function probeSpeicher(): SpeicherProbe[] {
  const heute = iso(new Date());
  const { db } = localStorageBytes();
  const dbKB = Math.round(db / 1024);
  const bestand = leseSpeicherVerlauf().filter((p) => p.tag !== heute);
  const liste = [...bestand, { tag: heute, dbKB }].sort((a, b) => a.tag.localeCompare(b.tag)).slice(-WACHSTUM_CAP);
  try { localStorage.setItem(WACHSTUM_KEY, JSON.stringify(liste)); } catch { /* egal */ }
  return liste;
}

/** Wachstum über die gespeicherte Historie: KB-Differenz erste→letzte Probe. */
export function wachstumKB(verlauf: SpeicherProbe[]): number {
  if (verlauf.length < 2) return 0;
  return verlauf[verlauf.length - 1].dbKB - verlauf[0].dbKB;
}

/* ---------- Tages-/Wochen-Report (#79/#80) ---------- */
export interface ReportUebersicht { heuteN: number; heuteScore: number | null; wocheN: number; wocheScore: number | null; gesamtN: number }

export function reportUebersicht(verlauf: CheckVerlaufEintrag[]): ReportUebersicht {
  const heute = iso(new Date());
  const wocheAb = iso(new Date(Date.now() - 6 * 86_400_000));
  const mittel = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);
  const heuteScores = verlauf.filter((v) => iso(new Date(v.zeit)) === heute).map((v) => v.score);
  const wocheScores = verlauf.filter((v) => iso(new Date(v.zeit)) >= wocheAb).map((v) => v.score);
  return {
    heuteN: heuteScores.length, heuteScore: mittel(heuteScores),
    wocheN: wocheScores.length, wocheScore: mittel(wocheScores),
    gesamtN: verlauf.length,
  };
}

/* ---------- Service-Worker / Cache ---------- */
export async function leseCaches(): Promise<{ namen: string[]; sw: boolean }> {
  let namen: string[] = [];
  try { if ("caches" in window) namen = await caches.keys(); } catch { /* egal */ }
  const sw = typeof navigator !== "undefined" && "serviceWorker" in navigator && !!navigator.serviceWorker.controller;
  return { namen, sw };
}

export async function leereCaches(): Promise<number> {
  let n = 0;
  try {
    if ("caches" in window) {
      const keys = await caches.keys();
      for (const k of keys) { if (await caches.delete(k)) n++; }
    }
  } catch { /* egal */ }
  return n;
}
