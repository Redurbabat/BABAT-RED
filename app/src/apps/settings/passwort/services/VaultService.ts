import type { DB, VaultBox, VaultMeta, PasswortEintrag } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export const VAULT_ITERATIONS = 250000;
const VAULT_CHECK = "BABAT_RED_VAULT_V1";

/* ===== Base64-Helfer ===== */
export function vaultB64(bytes: ArrayBuffer | Uint8Array): string {
  let s = "";
  new Uint8Array(bytes).forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s);
}

export function vaultBytes(b64: string): Uint8Array<ArrayBuffer> {
  const s = atob(b64);
  const a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
  return a;
}

/* ===== Schlüsselableitung (PBKDF2 → AES-GCM) ===== */
export function vaultIterations(value: unknown): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 100_000 ||
    value > 5_000_000
  ) {
    throw new Error("Ungültige PBKDF2-Iterationszahl.");
  }
  return value;
}

export async function vaultDerive(
  master: string,
  salt: Uint8Array,
  iterations = VAULT_ITERATIONS,
): Promise<CryptoKey> {
  const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(master), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: vaultIterations(iterations), hash: "SHA-256" },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/* ===== Ver-/Entschlüsselung ===== */
export async function vaultEncrypt(text: string, key: CryptoKey): Promise<VaultBox> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));
  return { v: 1, iv: vaultB64(iv), data: vaultB64(data) };
}

export async function vaultDecrypt(box: VaultBox, key: CryptoKey): Promise<string> {
  if (!box?.iv || !box?.data) throw new Error("Ungültige Tresordaten");
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: vaultBytes(box.iv) }, key, vaultBytes(box.data));
  return new TextDecoder().decode(plain);
}

/* ===== Tresor einrichten / entsperren =====
 * Geben den abgeleiteten Schlüssel zurück; dieser bleibt NUR im Arbeitsspeicher
 * (React-State) und wird niemals in die Datenbank geschrieben. */
export async function setupVault(master: string): Promise<{ meta: VaultMeta; key: CryptoKey }> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await vaultDerive(master, salt);
  const check = await vaultEncrypt(VAULT_CHECK, key);
  const meta: VaultMeta = { v: 1, salt: vaultB64(salt), iterations: VAULT_ITERATIONS, check };
  return { meta, key };
}

export async function unlockVault(master: string, meta: VaultMeta): Promise<CryptoKey> {
  const key = await vaultDerive(master, vaultBytes(meta.salt), meta.iterations);
  const check = await vaultDecrypt(meta.check, key);
  if (check !== VAULT_CHECK) throw new Error("Prüfwert falsch");
  return key;
}

/* ===== DB-Mutatoren ===== */
export function saveVaultMeta(meta: VaultMeta) {
  return (db: DB) => {
    db.settings.passwordVault = meta;
  };
}

export function addPwEntry(srv: string, usr: string, secret: VaultBox, note: string) {
  return (db: DB) => {
    const eintrag: PasswortEintrag = { id: uid(), srv, usr, secret, note };
    db.passwoerter = [...(db.passwoerter || []), eintrag];
  };
}

export function delPwEntry(id: string) {
  return (db: DB) => {
    db.passwoerter = (db.passwoerter || []).filter((x) => x.id !== id);
  };
}

/* ===== Passwort-Generator ===== */
export function generatePassword(len = 16): string {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=";
  let pw = "";
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  arr.forEach((n) => (pw += chars[n % chars.length]));
  return pw;
}
