import { dbStore } from "../../../../database/store";
import { istKopiert, migriereBereich } from "../../../../database/migrationRunner";
import { meldeBereichsPersistenz, mitNachzueglern, ordneWieOriginal, synchronisiereBereiche } from "../../../../database/eingefroreneBereiche";
import type { GymLog } from "../../../../database/schema";
import {
  GYM_LOG_BEREICH, gymLogLoeschen, gymLogMigration, gymLogSchreiben, gymLogsLesen,
} from "./gymLogSpeicher";

/* ============================================================
 * 🏋️ Start-Schritt für die Trainingssätze (Master-Audit Nr. 31)
 *
 * Anders als bei den Dokumenten (Nr. 30) darf das nicht am Öffnen einer
 * Ansicht hängen: Die Logs werden auch von der Fitness-Auswertung, der
 * Statistik und der Kalender-Brücke gelesen. Also läuft es beim App-Start —
 * einmal, bewusst nachgelagert geladen, damit nichts davon im Start-Chunk
 * landet (Chunk-Disziplin).
 *
 * Ablauf: migrieren (falls nötig) → aus IndexedDB in den Arbeitsspeicher
 * spiegeln. Schlägt etwas fehl, bleibt schlicht der bisherige Zustand aus
 * `localStorage` stehen — die App funktioniert weiter wie vorher.
 * ============================================================ */

let gelaufen = false;
let ladeFehler: string | null = null;
const hoerer = new Set<() => void>();

/** Konnten die Sätze NICHT aus IndexedDB geholt werden? Dann zeigt die App den
 * eingefrorenen älteren Stand — sichtbar machen statt still anzeigen. */
export function gymLadeFehler(): string | null { return ladeFehler; }

export function beobachteGymLadeFehler(h: () => void): () => void {
  hoerer.add(h);
  return () => hoerer.delete(h);
}

function melde(text: string | null): void {
  ladeFehler = text;
  hoerer.forEach((h) => h());
}

export async function starteGymLogSpeicher(): Promise<void> {
  if (gelaufen) return;
  gelaufen = true;
  try {
    if (!istKopiert(dbStore.getSnapshot(), GYM_LOG_BEREICH)) {
      const ergebnis = await migriereBereich(gymLogMigration());
      if (!ergebnis.ok) {
        // Kein Abbruch der App: Ohne Marker bleibt `localStorage` massgeblich,
        // und genau von dort liest die App dann weiter.
        if (ergebnis.grund !== "demo-modus") {
          console.warn("Gym-Logs: Migration abgebrochen —", ergebnis.text);
        }
        return;
      }
    }
    // Reihenfolge der alten Liste erhalten — IndexedDB liefert nach Schlüssel
    // sortiert, nicht in Einfügereihenfolge (Nr. 33).
    const ausZiel = await gymLogsLesen();
    const logs = ordneWieOriginal(
      GYM_LOG_BEREICH,
      // Nichts verlieren, was im Zeitfenster vor der Anmeldung
      // geschrieben wurde (z. B. beim Öffnen gesäte Vorlagen).
      mitNachzueglern(ausZiel, dbStore.getSnapshot().redOs?.gym?.logs),
    );
    // Spiegeln statt Umbauen: Alle 22 Lesestellen bleiben unverändert.
    dbStore.aktualisiereOhneSpeichern((db) => {
      if (!db.redOs) return;
      if (!db.redOs.gym) db.redOs.gym = { logs: [] };
      db.redOs.gym.logs = logs;
    });
    // ERST spiegeln, DANN anmelden: Andersherum wäre der erste Abgleich ein
    // Löschbefehl für alles, was noch nicht im Arbeitsspeicher steht.
    meldeBereichsPersistenz(GYM_LOG_BEREICH, {
      schreiben: (satz) => gymLogSchreiben(satz as GymLog),
      loeschen: gymLogLoeschen,
      // Angemeldet wird der Stand des ZIELS, nicht die gespiegelte Liste:
      // Sonst gälten die Nachzügler als bereits geschrieben und würden nie
      // dort ankommen. Der Abgleich schreibt sie gleich nach.
    }, ausZiel);
    synchronisiereBereiche(dbStore.getSnapshot());
    melde(null);
  } catch (e) {
    console.error("Gym-Logs konnten nicht geladen werden", e);
    melde(e instanceof Error ? e.message : String(e));
  }
}
