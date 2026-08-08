import { dbStore } from "../../../../database/store";
import { istKopiert, migriereBereich } from "../../../../database/migrationRunner";
import { meldeBereichsPersistenz, ordneWieOriginal } from "../../../../database/eingefroreneBereiche";
import type { FinanzEintrag } from "../../../../database/schema";
import {
  FINANZ_BEREICH, buchungLoeschen, buchungSchreiben, buchungenLesen, finanzMigration,
} from "./finanzSpeicher";

/* ============================================================
 * 💰 Start-Schritt für die Buchungen (Master-Audit Nr. 33)
 *
 * Gleiches Muster wie Nr. 31/32. Schlägt etwas fehl, bleibt `localStorage`
 * massgeblich und die Zahlen stimmen weiterhin — nur der Speicherort wechselt
 * dann eben nicht.
 * ============================================================ */

let gelaufen = false;
let ladeFehler: string | null = null;
const hoerer = new Set<() => void>();

export function finanzLadeFehler(): string | null { return ladeFehler; }

export function beobachteFinanzLadeFehler(h: () => void): () => void {
  hoerer.add(h);
  return () => hoerer.delete(h);
}

function melde(text: string | null): void {
  ladeFehler = text;
  hoerer.forEach((h) => h());
}

export async function starteFinanzSpeicher(): Promise<void> {
  if (gelaufen) return;
  gelaufen = true;
  try {
    if (!istKopiert(dbStore.getSnapshot(), FINANZ_BEREICH)) {
      const ergebnis = await migriereBereich(finanzMigration());
      if (!ergebnis.ok) {
        if (ergebnis.grund !== "demo-modus") {
          console.warn("Buchungen: Migration abgebrochen —", ergebnis.text);
        }
        return;
      }
    }
    // Reihenfolge der alten Liste erhalten — IndexedDB liefert nach Schlüssel
    // sortiert, nicht in Einfügereihenfolge (Nr. 33).
    const buchungen = ordneWieOriginal(FINANZ_BEREICH, await buchungenLesen());
    dbStore.aktualisiereOhneSpeichern((db) => {
      if (db.finanzen) db.finanzen.eintraege = buchungen;
    });
    // ERST spiegeln, DANN anmelden — sonst wäre der erste Abgleich ein
    // Löschbefehl für alles, was noch nicht im Arbeitsspeicher steht.
    meldeBereichsPersistenz(FINANZ_BEREICH, {
      schreiben: (satz) => buchungSchreiben(satz as FinanzEintrag),
      loeschen: buchungLoeschen,
    }, buchungen);
    melde(null);
  } catch (e) {
    console.error("Buchungen konnten nicht geladen werden", e);
    melde(e instanceof Error ? e.message : String(e));
  }
}
