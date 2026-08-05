/* ============================================================
 * 🔑 Cloud-Schlüssel-Halter (Betreiber-Freigabe 2026-07-10:
 * „speichere ab jetzt Daten auf Supabase").
 *
 * Vorher lebte der E2E-Schlüssel nur im State der Cloud-Ansicht —
 * beim Verlassen der Einstellungen starb der Auto-Sync. Dieser
 * Modul-Halter hält Schlüssel/Salt/Passwort AUSSCHLIESSLICH im
 * Arbeitsspeicher (NIE localStorage — Constitution: Krypto nie
 * abschwächen). Nach einem Seiten-Neuladen muss der Nutzer das
 * Backup-Passwort einmal neu eingeben — das ist der Preis der E2E-
 * Verschlüsselung und bleibt so.
 * ============================================================ */

let key: CryptoKey | null = null;
let salt: string | null = null;
let passwort = ""; // fürs Neu-Ableiten, falls ein anderes Gerät den Salt erneuert hat
export const CLOUD_KEY_EVENT = "red-cloud-key-changed";

export function setzeCloudSchluessel(k: CryptoKey, s: string, pw: string): void {
  key = k;
  salt = s;
  passwort = pw;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CLOUD_KEY_EVENT));
}

export function holeCloudSchluessel(): { key: CryptoKey; salt: string; passwort: string } | null {
  return key && salt ? { key, salt, passwort } : null;
}

export function loescheCloudSchluessel(): void {
  key = null;
  salt = null;
  passwort = "";
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CLOUD_KEY_EVENT));
}
