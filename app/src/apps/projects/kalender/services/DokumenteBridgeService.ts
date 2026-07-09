import type { DB, KalenderEvent } from "../../../../database/schema";

/**
 * Brücke Dokumente → Kalender: leitet virtuelle Kalender-Einträge für
 * ablaufende Dokumente ab (rein lesend, KEINE Mutation von `db`, NICHTS
 * wird in `db.kalender` geschrieben).
 *
 * Rechercheergebnis (2026-07-09): `DokumentMeta` (app/src/database/schema.ts)
 * hat ausschliesslich die Felder `{ id, name, mime, size, tags, notiz, datum }`.
 * `datum` wird in `DokumenteService.neueDokumentMeta()` beim Hochladen auf
 * `iso(new Date())` gesetzt — das ist das Hochlade-/Erstellungsdatum, KEIN
 * Ablauf-/Gültigkeits-Datum. Durchsucht wurden zusätzlich `app/src/apps/documents/**`
 * (dokumente/, datenkontrolle/) sowie das gesamte `app/src` nach
 * `ablauf|gueltig|gültig|expiry|verfall|renewal` — kein Dokument-Feld für
 * Pass-/Ausweis-/Versicherungs-Ablauf o. Ä. existiert. Es wird daher KEIN
 * Feld erfunden: die Funktion liefert defensiv `[]`, bis ein echtes
 * Ablauf-Datum-Feld im Dokumente-Modul ergänzt wird.
 */
export function documentExpiryEventsAsEvents(_db: DB): KalenderEvent[] {
  return [];
}
