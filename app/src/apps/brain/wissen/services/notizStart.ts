import { dbStore } from "../../../../database/store";
import { istKopiert, migriereBereich } from "../../../../database/migrationRunner";
import { meldeBereichsPersistenz, mitNachzueglern, ordneWieOriginal, synchronisiereBereiche } from "../../../../database/eingefroreneBereiche";
import type { WissenNotiz } from "../../../../database/schema";
import {
  NOTIZ_BEREICH, notizLoeschen, notizMigration, notizSchreiben, notizenLesen,
} from "./notizSpeicher";

/* ============================================================
 * 🧠 Start-Schritt für die Notizen (Master-Audit Nr. 36)
 *
 * Gleiches Muster wie Nr. 31–33. Schlägt etwas fehl, bleibt `localStorage`
 * massgeblich und der Brain-Bereich arbeitet unverändert weiter.
 * ============================================================ */

let gelaufen = false;
let ladeFehler: string | null = null;
const hoerer = new Set<() => void>();

export function notizLadeFehler(): string | null { return ladeFehler; }

export function beobachteNotizLadeFehler(h: () => void): () => void {
  hoerer.add(h);
  return () => hoerer.delete(h);
}

function melde(text: string | null): void {
  ladeFehler = text;
  hoerer.forEach((h) => h());
}

export async function starteNotizSpeicher(): Promise<void> {
  if (gelaufen) return;
  gelaufen = true;
  try {
    if (!istKopiert(dbStore.getSnapshot(), NOTIZ_BEREICH)) {
      const ergebnis = await migriereBereich(notizMigration());
      if (!ergebnis.ok) {
        if (ergebnis.grund !== "demo-modus") {
          console.warn("Notizen: Migration abgebrochen —", ergebnis.text);
        }
        return;
      }
    }
    // Reihenfolge der alten Liste erhalten — im Brain steht die zuletzt
    // angelegte Notiz vorn (`[notiz, ...bestehende]`), nicht hinten.
    const ausZiel = await notizenLesen();
    const notizen = ordneWieOriginal(
      NOTIZ_BEREICH,
      // Nichts verlieren, was im Zeitfenster vor der Anmeldung
      // geschrieben wurde (z. B. beim Öffnen gesäte Vorlagen).
      mitNachzueglern(ausZiel, dbStore.getSnapshot().redOs?.notizen),
    );
    dbStore.aktualisiereOhneSpeichern((db) => {
      if (db.redOs) db.redOs.notizen = notizen;
    });
    meldeBereichsPersistenz(NOTIZ_BEREICH, {
      schreiben: (satz) => notizSchreiben(satz as WissenNotiz),
      loeschen: notizLoeschen,
      // Angemeldet wird der Stand des ZIELS, nicht die gespiegelte Liste:
      // Sonst gälten die Nachzügler als bereits geschrieben und würden nie
      // dort ankommen. Der Abgleich schreibt sie gleich nach.
    }, ausZiel);
    synchronisiereBereiche(dbStore.getSnapshot());
    melde(null);
  } catch (e) {
    console.error("Notizen konnten nicht geladen werden", e);
    melde(e instanceof Error ? e.message : String(e));
  }
}
