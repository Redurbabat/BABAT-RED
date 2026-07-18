import type { DB } from "../../../../database/schema";
import { STORAGE_KEY, meldeExternenRestore } from "../../../../database/store";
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
  if (!res.ok) throw new Error(`Cloud-Fehler ${res.status}`);
  return res;
}

export async function fetchBackup(session: CloudSession): Promise<CloudBackupRow | null> {
  const res = await restFetch(session, `${TABLE}?user_id=eq.${session.user_id}&select=payload,updated_at`, { method: "GET" });
  const rows = (await res.json()) as CloudBackupRow[];
  return rows[0] || null;
}

/** Lädt das Chiffrat hoch und gibt den gesetzten `updated_at`-Zeitstempel zurück
 * (damit der Aufrufer denselben Stand als „hier angewendet" markieren kann). */
export async function uploadBackup(session: CloudSession, payload: CloudPayload): Promise<string> {
  const updated_at = new Date().toISOString();
  await restFetch(session, TABLE, {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify([{ user_id: session.user_id, payload, updated_at }]),
  });
  markiereAngewendet(updated_at);
  return updated_at;
}

/* ===== „Zuletzt hier angewendeter" Cloud-Stand (für den Geräte-Abgleich) =====
 * Merkt sich, welcher Cloud-Stand (updated_at) zuletzt auf DIESEM Gerät gilt —
 * per Upload ODER per Restore. Beim Entsperren auf einem anderen Gerät kann RED
 * so erkennen, ob die Cloud NEUER ist (dann automatisch laden). Kein Chiffrat,
 * nur ein Zeitstempel. */
const APPLIED_KEY = "babatred_cloud_applied_v1";
export function markiereAngewendet(updatedAtIso: string): void {
  try { localStorage.setItem(APPLIED_KEY, updatedAtIso); } catch { /* egal — nur Optimierung */ }
}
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
  const box = await vaultEncrypt(BACKUP_CHECK + JSON.stringify(db), key);
  return { v: 1, salt: saltB64, iterations: VAULT_ITERATIONS, iv: box.iv, data: box.data, geraet: navigator.platform || "" };
}

/** Entschlüsselt ein Cloud-Backup mit dem Backup-Passwort; falsches Passwort → Fehler. */
export async function decryptBackup(payload: CloudPayload, passwort: string): Promise<{ dbJson: string; key: CryptoKey; saltB64: string }> {
  const key = await vaultDerive(passwort, vaultBytes(payload.salt));
  let text: string;
  try {
    text = await vaultDecrypt({ v: 1, iv: payload.iv, data: payload.data }, key);
  } catch {
    throw new Error("Backup-Passwort falsch.");
  }
  if (!text.startsWith(BACKUP_CHECK)) throw new Error("Backup-Passwort falsch.");
  return { dbJson: text.slice(BACKUP_CHECK.length), key, saltB64: payload.salt };
}

/** Ersetzt den lokalen Datenstand durch das Backup (Aufrufer lädt danach neu). */
export function restoreDb(dbJson: string): void {
  const parsed = JSON.parse(dbJson) as Partial<DB>;
  if (!parsed || typeof parsed !== "object" || !parsed.settings || !parsed.profil) {
    throw new Error("Kein gültiges BABAT-RED-Backup.");
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  meldeExternenRestore(); // andere Tabs laden frisch; dieser Tab schreibt bis zum Reload nicht mehr
}

/* ===== DB-Mutator: Auto-Sync-Schalter ===== */
export function setCloudAuto(auto: boolean) {
  return (db: DB) => {
    db.settings.cloud = { ...(db.settings.cloud || {}), auto };
  };
}
