// RecurrenceExceptionService: Hilfsfunktionen fuer "Nur diesen Termin ueberspringen"
// bei wiederkehrenden KalenderEvent-Serien (recur: daily/weekly/monthly/yearly).
//
// WICHTIG (Integrations-Hinweis): `KalenderEvent` (app/src/database/schema.ts) hat
// aktuell NOCH KEIN `ausnahmen?: string[]`-Feld. Dieser Service geht davon aus, dass
// ein solches Feld ergaenzt wird (Name-Vorschlag: `ausnahmen`), das eine Liste von
// ISO-Datums-Strings ("YYYY-MM-DD") einzelner uebersprungener Vorkommen enthaelt.
//
// Die eigentliche Verdrahtung — `expandEvents()` (KalenderService.ts) muesste beim
// Erzeugen jedes Vorkommens (`ds`) pruefen, ob `ds` in `event.ausnahmen` steht, und
// dieses Vorkommen dann NICHT in die Ausgabe aufnehmen — ist ein separater
// Folge-Integrationsschritt und wird HIER NICHT vorgenommen.

/** Prueft, ob ein Vorkommens-Datum (ISO "YYYY-MM-DD") als Ausnahme markiert ist. */
export function istAusnahme(ausnahmen: string[] | undefined, datum: string): boolean {
  if (!ausnahmen || ausnahmen.length === 0) return false;
  return ausnahmen.includes(datum);
}

/** Liefert eine neue Ausnahmen-Liste mit `datum` ergaenzt (keine Duplikate). */
export function fuegeAusnahmeHinzu(ausnahmen: string[] | undefined, datum: string): string[] {
  const liste = ausnahmen ? [...ausnahmen] : [];
  if (!liste.includes(datum)) liste.push(datum);
  return liste;
}

/** Liefert eine neue Ausnahmen-Liste ohne `datum`. */
export function entferneAusnahme(ausnahmen: string[] | undefined, datum: string): string[] {
  if (!ausnahmen || ausnahmen.length === 0) return [];
  return ausnahmen.filter((d) => d !== datum);
}
