import { dbStore } from "../../../../database/store";
import { istKopiert, migriereBereich } from "../../../../database/migrationRunner";
import {
  meldeBereichsPersistenz, mitNachzueglern, ordneWieOriginal, synchronisiereBereiche,
} from "../../../../database/eingefroreneBereiche";
import type { AutoEintrag, BaustelleEintrag } from "../../../../database/schema";
import {
  AUTO_BEREICH, BAUSTELLE_BEREICH, baustelleMigration, baustelleSpeicher,
  fahrtenMigration, fahrtenSpeicher,
} from "./arbeitszeitSpeicher";

/* ============================================================
 * 🧱🚗 Start-Schritt für Arbeitstage und Fahrten
 * (Master-Audit Nr. 36, Stufe 7)
 *
 * Beide Bereiche laufen getrennt durch dasselbe Verfahren: Bricht einer ab,
 * bleibt der andere davon unberührt und arbeitet aus `localStorage` weiter.
 * ============================================================ */

let gelaufen = false;
let ladeFehler: string | null = null;
const hoerer = new Set<() => void>();

export function arbeitszeitLadeFehler(): string | null { return ladeFehler; }

export function beobachteArbeitszeitLadeFehler(h: () => void): () => void {
  hoerer.add(h);
  return () => hoerer.delete(h);
}

function melde(text: string | null): void {
  ladeFehler = text;
  hoerer.forEach((h) => h());
}

async function starteBaustelle(): Promise<void> {
  if (!istKopiert(dbStore.getSnapshot(), BAUSTELLE_BEREICH)) {
    const ergebnis = await migriereBereich(baustelleMigration());
    if (!ergebnis.ok) {
      if (ergebnis.grund !== "demo-modus") {
        console.warn("Arbeitstage: Migration abgebrochen —", ergebnis.text);
      }
      return;
    }
  }
  const ausZiel = await baustelleSpeicher.lesen();
  const eintraege = ordneWieOriginal(
    BAUSTELLE_BEREICH,
    mitNachzueglern(ausZiel, dbStore.getSnapshot().baustelle),
  );
  dbStore.aktualisiereOhneSpeichern((db) => { db.baustelle = eintraege; });
  meldeBereichsPersistenz(BAUSTELLE_BEREICH, {
    schreiben: (satz) => baustelleSpeicher.schreiben(satz as BaustelleEintrag),
    loeschen: baustelleSpeicher.loeschen,
  }, ausZiel);
}

async function starteFahrten(): Promise<void> {
  if (!istKopiert(dbStore.getSnapshot(), AUTO_BEREICH)) {
    const ergebnis = await migriereBereich(fahrtenMigration());
    if (!ergebnis.ok) {
      if (ergebnis.grund !== "demo-modus") {
        console.warn("Fahrten: Migration abgebrochen —", ergebnis.text);
      }
      return;
    }
  }
  const ausZiel = await fahrtenSpeicher.lesen();
  const eintraege = ordneWieOriginal(
    AUTO_BEREICH,
    mitNachzueglern(ausZiel, dbStore.getSnapshot().autoTracking?.eintraege),
  );
  dbStore.aktualisiereOhneSpeichern((db) => {
    if (db.autoTracking) db.autoTracking.eintraege = eintraege;
  });
  meldeBereichsPersistenz(AUTO_BEREICH, {
    schreiben: (satz) => fahrtenSpeicher.schreiben(satz as AutoEintrag),
    loeschen: fahrtenSpeicher.loeschen,
  }, ausZiel);
}

export async function starteArbeitszeitSpeicher(): Promise<void> {
  if (gelaufen) return;
  gelaufen = true;
  // `allSettled`: Ein Fehler im einen Bereich darf den anderen nicht mitreissen.
  const ergebnisse = await Promise.allSettled([starteBaustelle(), starteFahrten()]);
  const gescheitert = ergebnisse.find((e) => e.status === "rejected");
  if (gescheitert) {
    console.error("Arbeitszeit-Daten konnten nicht geladen werden", gescheitert.reason);
    melde(gescheitert.reason instanceof Error
      ? gescheitert.reason.message
      : String(gescheitert.reason));
  } else {
    melde(null);
  }
  synchronisiereBereiche(dbStore.getSnapshot());
}
