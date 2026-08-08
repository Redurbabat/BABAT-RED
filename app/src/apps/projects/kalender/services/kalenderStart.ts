import { dbStore } from "../../../../database/store";
import { istKopiert, migriereBereich } from "../../../../database/migrationRunner";
import { meldeBereichsPersistenz, mitNachzueglern, ordneWieOriginal, synchronisiereBereiche } from "../../../../database/eingefroreneBereiche";
import type { KalenderEvent } from "../../../../database/schema";
import {
  KALENDER_BEREICH, kalenderMigration, terminLoeschen, terminSchreiben, termineLesen,
} from "./kalenderSpeicher";

/* ============================================================
 * 📅 Start-Schritt für die Termine (Master-Audit Nr. 32)
 *
 * Gleiches Muster wie bei den Trainingssätzen (Nr. 31) — und aus demselben
 * Grund, nur deutlicher: `db.kalender` wird an **54 Stellen in über 30 Dateien**
 * synchron gelesen. Der Speicherort wechselt, der Lesepfad nicht.
 *
 * Schlägt etwas fehl, bleibt `localStorage` massgeblich und die App läuft
 * unverändert weiter.
 * ============================================================ */

let gelaufen = false;
let ladeFehler: string | null = null;
const hoerer = new Set<() => void>();

export function kalenderLadeFehler(): string | null { return ladeFehler; }

export function beobachteKalenderLadeFehler(h: () => void): () => void {
  hoerer.add(h);
  return () => hoerer.delete(h);
}

function melde(text: string | null): void {
  ladeFehler = text;
  hoerer.forEach((h) => h());
}

export async function starteKalenderSpeicher(): Promise<void> {
  if (gelaufen) return;
  gelaufen = true;
  try {
    if (!istKopiert(dbStore.getSnapshot(), KALENDER_BEREICH)) {
      const ergebnis = await migriereBereich(kalenderMigration());
      if (!ergebnis.ok) {
        if (ergebnis.grund !== "demo-modus") {
          console.warn("Termine: Migration abgebrochen —", ergebnis.text);
        }
        return;
      }
    }
    // Reihenfolge der alten Liste erhalten — IndexedDB liefert nach Schlüssel
    // sortiert, nicht in Einfügereihenfolge (Nr. 33).
    const ausZiel = await termineLesen();
    const events = ordneWieOriginal(
      KALENDER_BEREICH,
      // Nichts verlieren, was im Zeitfenster vor der Anmeldung
      // geschrieben wurde (z. B. beim Öffnen gesäte Vorlagen).
      mitNachzueglern(ausZiel, dbStore.getSnapshot().kalender),
    );
    dbStore.aktualisiereOhneSpeichern((db) => { db.kalender = events; });
    // ERST spiegeln, DANN anmelden — sonst wäre der erste Abgleich ein
    // Löschbefehl für alles, was noch nicht im Arbeitsspeicher steht.
    meldeBereichsPersistenz(KALENDER_BEREICH, {
      schreiben: (satz) => terminSchreiben(satz as KalenderEvent),
      loeschen: terminLoeschen,
      // Angemeldet wird der Stand des ZIELS, nicht die gespiegelte Liste:
      // Sonst gälten die Nachzügler als bereits geschrieben und würden nie
      // dort ankommen. Der Abgleich schreibt sie gleich nach.
    }, ausZiel);
    synchronisiereBereiche(dbStore.getSnapshot());
    melde(null);
  } catch (e) {
    console.error("Termine konnten nicht geladen werden", e);
    melde(e instanceof Error ? e.message : String(e));
  }
}
