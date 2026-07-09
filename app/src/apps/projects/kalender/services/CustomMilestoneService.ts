// RED Kalender — "Eigener Meilenstein"-Countdown (additiv)
//
// HINWEIS: `Settings` (app/src/database/schema.ts) hat bewusst KEIN eigenes
// Feld für frei definierte Meilensteine. Die Einträge leben stattdessen in
// `db.settings` — dem bestehenden additiven Ablageort für kleine Feature-
// Daten (Muster: `EventPinService.ts` → `settings.kalenderGepinnt?`,
// `RecentEventsService.ts` → `settings.kalenderZuletztGeoeffnet?`).
//
// ⚠️ AUSSTEHEND für die Integration: `Settings` in schema.ts braucht das
// optionale Feld `kalenderMeilensteine?: Meilenstein[]`. Bis dahin greift
// dieser Service defensiv über `(db.settings as any).kalenderMeilensteine`,
// damit er schon jetzt typsicher (`tsc -b`) baut, ohne schema.ts zu verändern.

import type { DB } from "../../../../database/schema";

/** Ein frei definierter Ziel-Termin, unabhängig von Kalender-Events. */
export interface Meilenstein {
  id: string;
  name: string;
  /** ISO-Datum (YYYY-MM-DD) */
  datum: string;
}

/** Liest die gespeicherten Meilensteine, niemals `undefined`. */
export function leseMeilensteine(db: DB): Meilenstein[] {
  const liste = (db.settings as any).kalenderMeilensteine;
  return Array.isArray(liste) ? liste : [];
}

/**
 * Mutator: fügt einen neuen Meilenstein hinzu. Die ID wird vom Aufrufer
 * übergeben (keine `Date.now()`/`Math.random()`-Aufrufe innerhalb dieser
 * reinen Service-Datei — Muster wie in `EventPinService.ts`).
 */
export function fuegeMeilensteinHinzu(
  name: string,
  datum: string,
  id: string
): (db: DB) => void {
  return (db: DB) => {
    const settings = db.settings as any;
    const aktuell: Meilenstein[] = Array.isArray(settings.kalenderMeilensteine)
      ? settings.kalenderMeilensteine
      : [];
    settings.kalenderMeilensteine = [...aktuell, { id, name, datum }];
  };
}

/** Mutator: entfernt einen Meilenstein anhand seiner ID. */
export function entferneMeilenstein(id: string): (db: DB) => void {
  return (db: DB) => {
    const settings = db.settings as any;
    const aktuell: Meilenstein[] = Array.isArray(settings.kalenderMeilensteine)
      ? settings.kalenderMeilensteine
      : [];
    settings.kalenderMeilensteine = aktuell.filter((m) => m.id !== id);
  };
}

/** Anzahl Tage zwischen `heute` und `datum` (beide ISO-Datumsstrings). */
export function tageBisZiel(datum: string, heute: string): number {
  return Math.round(
    (new Date(datum).getTime() - new Date(heute).getTime()) / 86400000
  );
}
