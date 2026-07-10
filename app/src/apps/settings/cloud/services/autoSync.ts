import { dbStore } from "../../../../database/store";
import { encryptDb, loadSession, uploadBackup } from "./CloudService";
import { holeCloudSchluessel } from "./cloudSchluessel";

/* ============================================================
 * ☁️ App-weiter Cloud-Auto-Sync (Betreiber-Freigabe 2026-07-10).
 * Läuft ab Boot: bei JEDER Datenänderung (Gym-Log, Notiz, Buchung …)
 * wird die DB — sofern (a) der Auto-Schalter an ist, (b) eine Cloud-
 * Sitzung besteht und (c) das Backup entsperrt ist — gebündelt (3 s)
 * verschlüsselt nach Supabase gesichert. In die Cloud geht NUR
 * Chiffrat (AES-GCM, Schlüssel nur im RAM). Fehler brechen nie die
 * App: sie landen still in der Konsole, der nächste Versuch kommt
 * mit der nächsten Änderung.
 * ============================================================ */

let gestartet = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let laeuft = false;

async function sichere(): Promise<void> {
  if (laeuft) return;
  const db = dbStore.getSnapshot();
  if (!db.settings.cloud?.auto) return;
  const session = loadSession();
  const schluessel = holeCloudSchluessel();
  if (!session || !schluessel) return; // nicht angemeldet/entsperrt → still aussetzen
  laeuft = true;
  try {
    const payload = await encryptDb(db, schluessel.key, schluessel.salt);
    await uploadBackup(session, payload);
    letzterSync = Date.now();
  } catch (e) {
    console.warn("[cloud-auto-sync]", e);
  } finally {
    laeuft = false;
  }
}

let letzterSync: number | null = null;
/** Für Status-Anzeigen (z. B. RED Gym): wann lief der letzte Auto-Upload? */
export function letzterCloudSync(): number | null {
  return letzterSync;
}

/** Boot-Hook (main.tsx): 1× starten, danach selbstlaufend. */
export function starteCloudAutoSync(): void {
  if (gestartet) return;
  gestartet = true;
  dbStore.subscribe(() => {
    clearTimeout(timer);
    timer = setTimeout(() => { void sichere(); }, 3000);
  });
}
