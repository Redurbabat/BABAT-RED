import type { DB } from "../../../../database/schema";
import {
  meldeExternenRestore,
  readStoredDb,
  schreibeDbPayloadBestaetigt,
  type DbPayloadRevision,
} from "../../../../database/store";
import { loescheMarkerFuerEingefrorene } from "../../../../database/eingefroreneBereiche";
import {
  leseBackupText,
} from "../../../../database/backupEnvelope";
import {
  vaultDerive,
  vaultEncrypt,
  vaultDecrypt,
  vaultB64,
  vaultBytes,
  VAULT_ITERATIONS,
} from "../../passwort/services/VaultService";

/* ============================================================
 * Cloud-Backup (Phase 3) — Ende-zu-Ende verschlüsselt.
 *
 * Gleiches Supabase-Projekt + Konto wie die Haupt-App (js/auth.js),
 * aber eigene Tabelle `user_backup_e2e`: dort liegt NUR Chiffrat.
 * Der Schlüssel wird aus einem separaten Backup-Passwort abgeleitet
 * (PBKDF2 250 000 Iterationen → AES-GCM, wie der Passwort-Tresor)
 * und existiert ausschließlich im Arbeitsspeicher.
 *
 * Bewusst ohne supabase-js: die drei benötigten Endpunkte (Login,
 * Token-Refresh, REST-Upsert/-Select) sind mit fetch abgedeckt.
 * ============================================================ */

export const SB_URL = "https://tatsxfojqleyhstuqawv.supabase.co";
export const SB_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRhdHN4Zm9qcWxleWhzdHVxYXd2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODIwMTYyODAsImV4cCI6MjA5NzU5MjI4MH0.OFD2chJUlR-nh8dD2ipsy60hzWQu1PQp2osdSBFQ-CI";

const SESSION_KEY = "babatred_cloud_session_v1";
const TABLE = "user_backup_e2e";
const BACKUP_CHECK = "BABAT_RED_BACKUP_V1|";

export interface CloudSession {
  access_token: string;
  refresh_token: string;
  user_id: string;
  email: string;
  expires_at: number; // Unix-Sekunden
}

export interface CloudPayload {
  v: 1;
  salt: string; // base64 — liegt beim Chiffrat, damit jedes Gerät entschlüsseln kann
  iterations: number;
  iv: string; // base64
  data: string; // base64 (AES-GCM-Chiffrat)
  geraet?: string;
}

export interface CloudBackupRow {
  payload: CloudPayload;
  updated_at: string;
}

export type CloudStandBewertung =
  | "gleich"
  | "cloud-voraus"
  | "konflikt";

export interface CloudUploadErgebnis extends CloudBackupRow {
  lokaleDb: DB;
}

export class CloudSyncKonfliktError extends Error {
  constructor(message = "Cloud-Stand hat sich geändert. Automatisches Überschreiben wurde gestoppt.") {
    super(message);
    this.name = "CloudSyncKonfliktError";
  }
}

export class CloudUploadBeschaeftigtError extends Error {
  constructor() {
    super("Ein anderer Tab sichert gerade in die Cloud. Bitte kurz erneut versuchen.");
    this.name = "CloudUploadBeschaeftigtError";
  }
}

export function istCloudSyncKonflikt(error: unknown): error is CloudSyncKonfliktError {
  return error instanceof CloudSyncKonfliktError;
}

export const CLOUD_SYNC_KONFLIKT_EVENT = "red-cloud-sync-konflikt";

/* ===== Sitzung (localStorage — Tokens, NIE das Backup-Passwort) ===== */
export function loadSession(): CloudSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as CloudSession;
    return s.access_token && s.refresh_token ? s : null;
  } catch {
    return null;
  }
}

function saveSession(s: CloudSession) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(s));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

interface AuthResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: { id: string; email: string };
}

async function authRequest(grant: "password" | "refresh_token", body: Record<string, string>): Promise<CloudSession> {
  let res: Response;
  try {
    res = await fetch(`${SB_URL}/auth/v1/token?grant_type=${grant}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SB_KEY },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Keine Verbindung zur Cloud (offline?).");
  }
  const json = (await res.json().catch(() => ({}))) as Partial<AuthResponse> & { error_description?: string; msg?: string };
  if (!res.ok || !json.access_token || !json.refresh_token || !json.user) {
    const msg = json.error_description || json.msg || `Fehler ${res.status}`;
    if (/invalid login|invalid_credentials/i.test(msg)) throw new Error("E-Mail oder Passwort falsch.");
    if (/not confirmed/i.test(msg)) throw new Error("E-Mail-Adresse noch nicht bestätigt.");
    throw new Error(msg);
  }
  const session: CloudSession = {
    access_token: json.access_token,
    refresh_token: json.refresh_token,
    user_id: json.user.id,
    email: json.user.email || "",
    expires_at: Math.floor(Date.now() / 1000) + (json.expires_in || 3600),
  };
  saveSession(session);
  return session;
}

export function cloudLogin(email: string, password: string): Promise<CloudSession> {
  return authRequest("password", { email, password });
}

/** Gibt eine gültige Sitzung zurück; erneuert Tokens kurz vor Ablauf. */
export async function ensureSession(s: CloudSession): Promise<CloudSession> {
  if (s.expires_at - 60 > Math.floor(Date.now() / 1000)) return s;
  try {
    return await authRequest("refresh_token", { refresh_token: s.refresh_token });
  } catch (e) {
    clearSession();
    throw e instanceof Error && /Verbindung/.test(e.message) ? e : new Error("Sitzung abgelaufen — bitte neu anmelden.");
  }
}

/* ===== REST: Backup-Zeile lesen / upserten ===== */
async function restFetch(session: CloudSession, path: string, init: RequestInit): Promise<Response> {
  const s = await ensureSession(session);
  let res: Response;
  try {
    res = await fetch(`${SB_URL}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: SB_KEY,
        Authorization: `Bearer ${s.access_token}`,
        "Content-Type": "application/json",
        ...(init.headers || {}),
      },
    });
  } catch {
    throw new Error("Keine Verbindung zur Cloud (offline?).");
  }
  if (res.status === 404) throw new Error("Cloud-Tabelle fehlt — bitte einmalig supabase/phase3_cloud_backup.sql im Supabase SQL-Editor ausführen.");
  if (res.status === 401 || res.status === 403) throw new Error("Keine Berechtigung — bitte neu anmelden.");
  if (res.status === 409) throw new CloudSyncKonfliktError();
  if (!res.ok) throw new Error(`Cloud-Fehler ${res.status}`);
  return res;
}

export async function fetchBackup(session: CloudSession): Promise<CloudBackupRow | null> {
  const res = await restFetch(session, `${TABLE}?user_id=eq.${session.user_id}&select=payload,updated_at`, { method: "GET" });
  const rows = (await res.json()) as CloudBackupRow[];
  return rows[0] || null;
}

/* ===== Upload-Koordination und optimistische Konkurrenzkontrolle =====
 *
 * `updated_at` ist dabei ausschließlich eine opake Revision: wir vergleichen
 * nie Geräteuhren oder sortieren Zeitstempel. Ein normaler Upload aktualisiert
 * nur die Zeile, die beim unmittelbar vorherigen Lesen gesehen wurde. Hat ein
 * anderes Gerät sie dazwischen ersetzt, liefert PostgREST `[]` und RED stoppt
 * mit einem Konflikt, statt einen neueren Stand per Last-Write-Wins zu löschen.
 */
const UPLOAD_LOCK_NAME = "babatred-cloud-upload-v1";
const UPLOAD_LEASE_KEY = "babatred_cloud_upload_lease_v1";
const UPLOAD_LEASE_MS = 5 * 60_000;
const uploadInstanz = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
  ? crypto.randomUUID()
  : `tab-${Math.random().toString(36).slice(2)}`;
let uploadKette: Promise<void> = Promise.resolve();

async function mitFallbackLease<T>(callback: () => Promise<T>): Promise<T> {
  if (typeof localStorage === "undefined") throw new CloudUploadBeschaeftigtError();

  const jetzt = Date.now();
  let token: string;
  try {
    const raw = localStorage.getItem(UPLOAD_LEASE_KEY);
    if (raw) {
      const lease = JSON.parse(raw) as { owner?: string; bis?: number };
      if (lease.owner !== uploadInstanz && Number(lease.bis) > jetzt) {
        throw new CloudUploadBeschaeftigtError();
      }
    }

    token = `${uploadInstanz}:${typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2)}`;
    localStorage.setItem(UPLOAD_LEASE_KEY, JSON.stringify({
      owner: uploadInstanz,
      token,
      bis: jetzt + UPLOAD_LEASE_MS,
    }));
    const kontrolliert = JSON.parse(localStorage.getItem(UPLOAD_LEASE_KEY) ?? "{}") as { token?: string };
    if (kontrolliert.token !== token) throw new CloudUploadBeschaeftigtError();
  } catch (error) {
    if (error instanceof CloudUploadBeschaeftigtError) throw error;
    // Ohne Web Locks UND ohne lesbare Lease lässt sich eine zweite Tab-Instanz
    // nicht sicher ausschließen. Konservativ pausieren statt blind hochladen.
    throw new CloudUploadBeschaeftigtError();
  }

  try {
    return await callback();
  } finally {
    try {
      const aktuell = JSON.parse(localStorage.getItem(UPLOAD_LEASE_KEY) ?? "{}") as { token?: string };
      if (aktuell.token === token) localStorage.removeItem(UPLOAD_LEASE_KEY);
    } catch { /* abgelaufene Lease wird spätestens nach fünf Minuten ignoriert */ }
  }
}

function mitTabUebergreifendemLock<T>(callback: () => Promise<T>): Promise<T> {
  const locks = typeof navigator !== "undefined" && "locks" in navigator
    ? navigator.locks
    : undefined;
  if (locks) return locks.request(UPLOAD_LOCK_NAME, { mode: "exclusive" }, callback);
  return mitFallbackLease(callback);
}

function serialisiereUpload<T>(callback: () => Promise<T>): Promise<T> {
  const ausfuehrung = uploadKette
    .catch(() => undefined)
    .then(() => mitTabUebergreifendemLock(callback));
  uploadKette = ausfuehrung.then(() => undefined, () => undefined);
  return ausfuehrung;
}

function neueOpakeRevision(vorher?: string): string {
  const jetzt = new Date().toISOString();
  if (jetzt !== vorher) return jetzt;
  return new Date(Date.parse(jetzt) + 1).toISOString();
}

async function schreibeBackupDirekt(
  session: CloudSession,
  payload: CloudPayload,
  erwartet: CloudBackupRow | null | undefined,
): Promise<string> {
  const updated_at = neueOpakeRevision(erwartet?.updated_at);

  // `undefined` ist der bewusst erzwungene, manuelle LWW-Pfad.
  if (erwartet === undefined) {
    await restFetch(session, TABLE, {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify([{ user_id: session.user_id, payload, updated_at }]),
    });
    return updated_at;
  }

  if (erwartet === null) {
    // Ohne Upsert: eine gleichzeitig von einem anderen Gerät angelegte Zeile
    // endet als 409 und wird als Konflikt behandelt.
    await restFetch(session, TABLE, {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify([{ user_id: session.user_id, payload, updated_at }]),
    });
    return updated_at;
  }

  const res = await restFetch(
    session,
    `${TABLE}?user_id=eq.${session.user_id}&updated_at=eq.${encodeURIComponent(erwartet.updated_at)}&select=updated_at`,
    {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ payload, updated_at }),
    },
  );
  const rows = (await res.json().catch(() => [])) as Array<{ updated_at?: string }>;
  if (rows.length !== 1) throw new CloudSyncKonfliktError();
  return updated_at;
}

/* ===== „Zuletzt hier angewendeter" Cloud-Stand (für den Geräte-Abgleich) =====
 *
 * V2 speichert zwei SHA-256-Fingerabdrücke: die tatsächlich angewendete
 * Chiffrat-Revision und den damaligen lokalen Datenstand. Dadurch lässt sich
 * kausal entscheiden, ohne Geräteuhren gegeneinander zu vergleichen.
 */
const APPLIED_KEY = "babatred_cloud_applied_v1";
const APPLIED_STATE_KEY = "babatred_cloud_applied_v2";

interface AngewendeterCloudStand {
  remote: string;
  lokal: string;
  owner: string;
}

function kanonischerJsonWert(wert: unknown): string {
  if (wert === null) return "null";
  if (Array.isArray(wert)) {
    return `[${wert.map((eintrag) => eintrag === undefined ? "null" : kanonischerJsonWert(eintrag)).join(",")}]`;
  }
  if (typeof wert === "object") {
    const objekt = wert as Record<string, unknown>;
    return `{${Object.keys(objekt)
      .filter((key) => objekt[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${kanonischerJsonWert(objekt[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(wert) ?? "null";
}

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function cloudPayloadFingerabdruck(payload: CloudPayload): Promise<string> {
  return sha256(kanonischerJsonWert(payload));
}

export function lokaleDbFingerabdruck(db: DB): Promise<string> {
  return sha256(kanonischerJsonWert(db));
}

function appliedStateKey(userId: string): string {
  return `${APPLIED_STATE_KEY}:${userId}`;
}

function angewendeterCloudStand(userId: string): AngewendeterCloudStand | null {
  try {
    const raw = localStorage.getItem(appliedStateKey(userId));
    if (!raw) return null;
    const stand = JSON.parse(raw) as Partial<AngewendeterCloudStand>;
    return typeof stand.remote === "string"
      && typeof stand.lokal === "string"
      && typeof stand.owner === "string"
      ? { remote: stand.remote, lokal: stand.lokal, owner: stand.owner }
      : null;
  } catch {
    return null;
  }
}

export async function markiereAngewendet(
  updatedAtIso: string,
  payload: CloudPayload,
  lokaleDb: DB,
  userId: string,
): Promise<void> {
  const [remote, lokal] = await Promise.all([
    cloudPayloadFingerabdruck(payload),
    lokaleDbFingerabdruck(lokaleDb),
  ]);
  try {
    localStorage.setItem(APPLIED_KEY, updatedAtIso);
    localStorage.setItem(
      appliedStateKey(userId),
      JSON.stringify({ remote, lokal, owner: uploadInstanz } satisfies AngewendeterCloudStand),
    );
  } catch { /* Metadaten fehlen => beim nächsten Abgleich bewusst Konflikt statt LWW */ }
}

export async function bewerteCloudStand(
  row: CloudBackupRow,
  lokaleDb: DB,
  userId: string,
): Promise<CloudStandBewertung> {
  const angewendet = angewendeterCloudStand(userId);
  if (!angewendet) return "konflikt";

  const [remote, lokal] = await Promise.all([
    cloudPayloadFingerabdruck(row.payload),
    lokaleDbFingerabdruck(lokaleDb),
  ]);
  if (remote === angewendet.remote) {
    if (lokal === angewendet.lokal) {
      // Nach einem Reload gehört die unveränderte, exakt passende Basis nun
      // dieser Tab-Instanz. Erst danach dürfen eigene lokale Änderungen als
      // kausaler Nachfolger automatisch hochgeladen werden.
      if (angewendet.owner !== uploadInstanz) {
        try {
          localStorage.setItem(
            appliedStateKey(userId),
            JSON.stringify({ ...angewendet, owner: uploadInstanz }),
          );
        } catch { /* ohne sichere Metadaten entscheidet der nächste Lauf erneut konservativ */ }
      }
      return "gleich";
    }
    return angewendet.owner === uploadInstanz ? "gleich" : "konflikt";
  }

  return lokal === angewendet.lokal ? "cloud-voraus" : "konflikt";
}

export function meldeCloudSyncKonflikt(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CLOUD_SYNC_KONFLIKT_EVENT));
}

export async function uploadAktuelleDb(
  session: CloudSession,
  key: CryptoKey,
  saltB64: string,
  leseDb: () => DB,
  optionen: { konfliktUeberschreiben?: boolean } = {},
): Promise<CloudUploadErgebnis> {
  return serialisiereUpload(async () => {
    // Der Snapshot wird absichtlich erst IM Lock gelesen. Ein bereits laufender
    // manueller/automatischer Upload kann so nie später mit älteren Daten gewinnen.
    // DBStore mutiert verschachtelte Werte in-place; deshalb reicht die Referenz
    // aus getSnapshot() nicht. Die JSON-Kopie friert genau diesen Upload-Stand
    // noch vor dem ersten await ein.
    const lokaleDb = JSON.parse(JSON.stringify(leseDb())) as DB;
    const frisch = await fetchBackup(session);

    if (frisch && !optionen.konfliktUeberschreiben) {
      const bewertung = await bewerteCloudStand(frisch, lokaleDb, session.user_id);
      if (bewertung !== "gleich") throw new CloudSyncKonfliktError();
    }

    const payload = await encryptDb(lokaleDb, key, saltB64);
    const updated_at = await schreibeBackupDirekt(
      session,
      payload,
      optionen.konfliktUeberschreiben ? undefined : frisch,
    );
    await markiereAngewendet(updated_at, payload, lokaleDb, session.user_id);
    return { payload, updated_at, lokaleDb };
  });
}

/** @deprecated Nur für die Anzeige alter Metadaten; nie zur Konfliktentscheidung. */
export function angewendetMs(): number {
  try { const v = localStorage.getItem(APPLIED_KEY); return v ? Date.parse(v) : 0; } catch { return 0; }
}

/* ===== E2E-Krypto (Tresor-Bausteine wiederverwendet) ===== */
export async function neuerBackupSchluessel(passwort: string): Promise<{ key: CryptoKey; saltB64: string }> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await vaultDerive(passwort, salt);
  return { key, saltB64: vaultB64(salt) };
}

export async function encryptDb(db: DB, key: CryptoKey, saltB64: string): Promise<CloudPayload> {
  // Cloud-Payload v1 bleibt absichtlich eine nackte DB: bereits ausgelieferte
  // Clients erwarten nach BABAT_RED_BACKUP_V1| direkt settings/profil. Der
  // gemeinsame Parser beim Entschlüsseln liest sowohl diese Form als auch das
  // versionierte Datei-Envelope, ohne alte Geräte auszusperren.
  const box = await vaultEncrypt(BACKUP_CHECK + JSON.stringify(db), key);
  return { v: 1, salt: saltB64, iterations: VAULT_ITERATIONS, iv: box.iv, data: box.data, geraet: navigator.platform || "" };
}

/** Entschlüsselt ein Cloud-Backup mit dem Backup-Passwort; falsches Passwort → Fehler. */
export async function decryptBackup(payload: CloudPayload, passwort: string): Promise<{ dbJson: string; key: CryptoKey; saltB64: string }> {
  const key = await vaultDerive(passwort, vaultBytes(payload.salt), payload.iterations);
  let text: string;
  try {
    text = await vaultDecrypt({ v: 1, iv: payload.iv, data: payload.data }, key);
  } catch {
    throw new Error("Backup-Passwort falsch.");
  }
  if (!text.startsWith(BACKUP_CHECK)) throw new Error("Backup-Passwort falsch.");
  const gelesen = leseBackupText(text.slice(BACKUP_CHECK.length));
  if (!gelesen.ok) throw new Error(`Cloud-Backup ist beschädigt: ${gelesen.fehler}`);
  return {
    dbJson: JSON.stringify(gelesen.backup.daten),
    key,
    saltB64: payload.salt,
  };
}

/** Ersetzt den lokalen Datenstand nur, wenn seit der Vorsicherung kein Tab
 * mehr gespeichert hat. `null` bedeutet: optimistische Revision veraltet. */
export function restoreDb(dbJson: string, revision: DbPayloadRevision): DB | null {
  const gelesen = leseBackupText(dbJson);
  if (!gelesen.ok) throw new Error(gelesen.fehler);
  const normalisiert = readStoredDb(
    JSON.stringify(gelesen.backup.daten),
    { getItem: () => null, setItem: () => undefined },
  );
  // Nr. 39: Wie beim lokalen Snapshot — der zurückgespielte Stand ist ab jetzt
  // massgeblich; stehen bleibende Marker würden ihn beim nächsten Start durch
  // den Inhalt aus IndexedDB ersetzen.
  if (!schreibeDbPayloadBestaetigt(
    loescheMarkerFuerEingefrorene(JSON.stringify(normalisiert)), revision)) {
    return null;
  }
  meldeExternenRestore(); // andere Tabs laden frisch; dieser Tab schreibt bis zum Reload nicht mehr
  return normalisiert;
}

/* ===== DB-Mutator: Auto-Sync-Schalter ===== */
export function setCloudAuto(auto: boolean) {
  return (db: DB) => {
    db.settings.cloud = { ...(db.settings.cloud || {}), auto };
  };
}
