import { dbStore } from "../../../../database/store";
import { istDemoModus } from "../../../../database/demoModus";
import {
  istCloudSyncKonflikt,
  loadSession,
  meldeCloudSyncKonflikt,
  uploadAktuelleDb,
} from "./CloudService";
import {
  CLOUD_KEY_EVENT,
  holeCloudSchluessel,
  loescheCloudSchluessel,
} from "./cloudSchluessel";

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
let dirty = false;
let fehlversuche = 0;

function plane(delayMs = 3000): void {
  clearTimeout(timer);
  timer = setTimeout(() => { void sichere(); }, delayMs);
}

async function sichere(): Promise<void> {
  if (laeuft) {
    dirty = true;
    return;
  }
  if (!dbStore.getSnapshot().settings.cloud?.auto) {
    dirty = false;
    return;
  }
  const session = loadSession();
  const schluessel = holeCloudSchluessel();
  if (!session || !schluessel) return; // nicht angemeldet/entsperrt → still aussetzen
  laeuft = true;
  dirty = false;
  try {
    await uploadAktuelleDb(
      session,
      schluessel.key,
      schluessel.salt,
      dbStore.getSnapshot,
    );
    letzterSync = Date.now();
    fehlversuche = 0;
  } catch (e) {
    if (istCloudSyncKonflikt(e)) {
      // Kein Retry gegen einen unbekannten Remote-Stand: Schlüssel aus dem
      // Auto-Sync entfernen und eine bewusste Entscheidung in der UI verlangen.
      dirty = false;
      fehlversuche = 0;
      loescheCloudSchluessel();
      meldeCloudSyncKonflikt();
    } else {
      dirty = true;
      fehlversuche += 1;
    }
    console.warn("[cloud-auto-sync]", e);
  } finally {
    laeuft = false;
    if (dirty) {
      const delay = fehlversuche > 0
        ? Math.min(60_000, 1000 * (2 ** Math.min(fehlversuche, 6)))
        : 250;
      plane(delay);
    }
  }
}

let letzterSync: number | null = null;
/** Für Status-Anzeigen (z. B. RED Gym): wann lief der letzte Auto-Upload? */
export function letzterCloudSync(): number | null {
  return letzterSync;
}

/** Boot-Hook (main.tsx): 1× starten, danach selbstlaufend. */
export function starteCloudAutoSync(): void {
  // Im Demo-Modus niemals synchronisieren: Beispieldaten duerfen nie in die
  // Cloud eines echten Kontos gelangen.
  if (istDemoModus()) return;
  if (gestartet) return;
  gestartet = true;
  dbStore.subscribe(() => {
    dirty = true;
    plane();
  });
  if (typeof window !== "undefined") {
    window.addEventListener("online", () => {
      if (dirty) plane(0);
    });
    window.addEventListener(CLOUD_KEY_EVENT, () => {
      if (dirty) plane(0);
    });
  }
}
