import type { DB } from "./schema";
import { dbStore, STORAGE_KEY } from "./store";
import { istDemoModus } from "./demoModus";
import { sichereSnapshotJetzt } from "../settings/autoBackup";

/* ============================================================
 * 🚚 Migrations-Werkzeug (Master-Audit Nr. 28)
 *
 * Setzt das in `docs/audit/MIGRATIONSVERFAHREN.md` (Nr. 27) festgelegte
 * Verfahren EINMAL als Code um, damit es nicht je Bereich neu — und jedes Mal
 * anders — implementiert wird.
 *
 * Der eine Satz, der alles trägt: **Eine Migration ist ein Kopiervorgang, kein
 * Umzug.** Dieses Modul löscht nichts. Es gibt hier keinen Pfad, der Quelldaten
 * anfasst; Bereinigung ist eine spätere, gesondert freigegebene Aufgabe (Nr. 42).
 *
 * Reihenfolge (unverhandelbar): Snapshot → Kopie → Zählvergleich → Id-Vergleich
 * → Marker. Jede Abweichung bricht ab und lässt den Marker ungesetzt; die App
 * liest dann weiter aus `localStorage`, als wäre nichts gewesen.
 * ============================================================ */

/** Ziel eines Bereichs — bewusst als Schnittstelle, damit der Lauf gegen jede
 * IndexedDB-Ablage (und im Test gegen eine Attrappe) arbeiten kann. */
export interface MigrationsZiel<T> {
  /** Schreibt EINEN Datensatz unter seiner Id (`put`, nie `add`). Ein zweiter
   * Lauf überschreibt dadurch, statt Dubletten anzulegen. */
  schreiben: (id: string, satz: T) => Promise<void>;
  /** Liest die Ids ZURÜCK aus dem Ziel. Bewusst nicht das, was der Lauf zu
   * schreiben glaubt — ein Vergleich gegen die eigene Absicht beweist nichts. */
  idsLesen: () => Promise<string[]>;
}

export interface BereichsMigration<T> {
  /** Bereichsname, zugleich Marker-Schlüssel (z. B. "dokumente"). */
  name: string;
  /** Quelle: die Datensätze aus der localStorage-Datenbank. */
  lesen: (db: DB) => readonly T[];
  /** Stabile Id je Datensatz. */
  idVon: (satz: T) => string;
  ziel: MigrationsZiel<T>;
}

export type MigrationsFehler =
  | "demo-modus"
  | "snapshot-fehlgeschlagen"
  | "doppelte-ids-in-quelle"
  | "leere-id-in-quelle"
  | "schreibfehler"
  | "ziel-nicht-lesbar"
  | "anzahl-abweichung"
  | "ids-fehlen-im-ziel"
  | "waisen-im-ziel"
  | "marker-abgelehnt";

export type MigrationsErgebnis =
  | { ok: true; bereich: string; anzahl: number; uebersprungen: boolean }
  | { ok: false; bereich: string; grund: MigrationsFehler; text: string };

/** Umgebung des Laufs — im Test ersetzbar, in der App die echten Bausteine. */
export interface MigrationsUmgebung {
  db: () => DB;
  snapshot: (schluessel: string) => Promise<boolean>;
  markerSetzen: (bereich: string) => boolean;
  jetzt: () => string;
  demo: () => boolean;
}

const ECHTE_UMGEBUNG: MigrationsUmgebung = {
  db: () => dbStore.getSnapshot(),
  snapshot: (schluessel) => sichereSnapshotJetzt(schluessel),
  // Marker über den bestätigten Write: Gewinnt ein anderer Tab das Rennen,
  // liefert das `false` — der Verlierer erzwingt nichts (Mehr-Tab, Nr. 40).
  markerSetzen: (bereich) =>
    dbStore.updateBestaetigt((entwurf) => {
      entwurf.migrationen = { ...(entwurf.migrationen ?? {}), [bereich]: "kopiert" };
    }, { payload: localStorage.getItem(STORAGE_KEY) }),
  jetzt: () => new Date().toISOString(),
  demo: () => istDemoModus(),
};

/** Ist der Bereich bereits kopiert? Leser entscheiden daran, welche Seite
 * massgeblich ist — und mischen niemals beide. */
export function istKopiert(db: DB, bereich: string): boolean {
  return db.migrationen?.[bereich] === "kopiert";
}

function fehler(bereich: string, grund: MigrationsFehler, text: string): MigrationsErgebnis {
  return { ok: false, bereich, grund, text };
}

/**
 * Führt das Verfahren für EINEN Bereich aus. Wirft nicht; jeder Ausgang ist ein
 * Ergebnis. Wiederanlauf-fest: ein zweiter Lauf legt nichts doppelt an, ein
 * bereits markierter Bereich wird gar nicht erst angefasst.
 */
export async function migriereBereich<T>(
  auftrag: BereichsMigration<T>,
  umgebung: MigrationsUmgebung = ECHTE_UMGEBUNG,
): Promise<MigrationsErgebnis> {
  const { name } = auftrag;

  // Beispieldaten werden nicht migriert — wie sie auch nicht gesichert werden.
  if (umgebung.demo()) {
    return fehler(name, "demo-modus", "Im Demo-Modus wird nicht migriert.");
  }

  const db = umgebung.db();
  if (istKopiert(db, name)) {
    return { ok: true, bereich: name, anzahl: 0, uebersprungen: true };
  }

  /* Schritt 1 — Originaldaten lesen. Reiner Lesevorgang. */
  const quelle = auftrag.lesen(db);
  const ids = quelle.map(auftrag.idVon);

  if (ids.some((id) => typeof id !== "string" || id.length === 0)) {
    return fehler(name, "leere-id-in-quelle",
      "Mindestens ein Datensatz hat keine Id — ohne Id ist kein Vergleich möglich.");
  }
  const quellIds = new Set(ids);
  if (quellIds.size !== ids.length) {
    // Ohne diese Prüfung sähe man später nur eine Anzahl-Abweichung und suchte
    // den Fehler im Ziel, obwohl er in der Quelle liegt.
    return fehler(name, "doppelte-ids-in-quelle",
      `Quelle enthält ${ids.length - quellIds.size} doppelte Id(s).`);
  }

  /* Schritt 2 — Snapshot. Ohne Sicherheitsnetz wird nicht kopiert. */
  const schluessel = `vor-migration-${name}-${umgebung.jetzt()}`;
  if (!(await umgebung.snapshot(schluessel))) {
    return fehler(name, "snapshot-fehlgeschlagen",
      "Vor-Migrations-Snapshot konnte nicht abgelegt werden — Migration abgebrochen.");
  }

  /* Schritt 3 — kopieren, je Datensatz unter seiner Id. */
  try {
    for (const satz of quelle) {
      await auftrag.ziel.schreiben(auftrag.idVon(satz), satz);
    }
  } catch (e) {
    // Teilstand im Ziel ist zulässig: Ohne Marker liest ihn niemand.
    return fehler(name, "schreibfehler",
      `Kopieren abgebrochen: ${e instanceof Error ? e.message : String(e)}`);
  }

  /* Schritte 4+5 — zurücklesen und vergleichen. */
  let zielIdListe: string[];
  try {
    zielIdListe = await auftrag.ziel.idsLesen();
  } catch (e) {
    return fehler(name, "ziel-nicht-lesbar",
      `Ziel konnte nicht zurückgelesen werden: ${e instanceof Error ? e.message : String(e)}`);
  }
  const zielIds = new Set(zielIdListe);

  // Eine Abweichung der ANZAHL (Schritt 4) hat immer genau eine von drei
  // Ursachen. Statt sie als nackte Zahl zu melden und den Suchenden im Dunkeln
  // zu lassen, wird direkt die Ursache benannt — die Prüfung ist dieselbe.
  const fehlende = [...quellIds].filter((id) => !zielIds.has(id));
  if (fehlende.length) {
    return fehler(name, "ids-fehlen-im-ziel",
      `${fehlende.length} Id(s) fehlen im Ziel, z. B. ${fehlende.slice(0, 3).join(", ")}.`);
  }
  const waisen = [...zielIds].filter((id) => !quellIds.has(id));
  if (waisen.length) {
    // Meist Reste eines früheren Laufs, deren Quelldatensatz inzwischen gelöscht
    // wurde. Nach dem Markerwechsel wären das wiederauferstandene Einträge.
    return fehler(name, "waisen-im-ziel",
      `${waisen.length} Datensatz/Datensätze im Ziel ohne Gegenstück in der Quelle, `
      + `z. B. ${waisen.slice(0, 3).join(", ")}.`);
  }
  if (zielIdListe.length !== quellIds.size) {
    return fehler(name, "anzahl-abweichung",
      `Ziel meldet ${zielIdListe.length} Datensätze bei ${quellIds.size} Ids — `
      + "dieselbe Id kommt im Ziel mehrfach vor.");
  }

  /* Schritt 6 — Marker. Erst ab hier liest irgendwer das Ziel. */
  if (!umgebung.markerSetzen(name)) {
    return fehler(name, "marker-abgelehnt",
      "Marker wurde nicht übernommen (anderer Tab war schneller). Lauf gefahrlos wiederholen.");
  }

  /* Schritt 7 — Original behalten: hier steht bewusst kein Code.
   * Schritt 8 — Bereinigung ist NICHT Teil der Migration (Nr. 42). */
  return { ok: true, bereich: name, anzahl: quellIds.size, uebersprungen: false };
}
