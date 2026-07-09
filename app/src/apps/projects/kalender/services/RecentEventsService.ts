// RED Kalender — "Zuletzt geöffnet"-Schnellzugriff (additiv)
//
// HINWEIS: `KalenderEvent` (app/src/database/schema.ts) hat bewusst KEIN
// eigenes Feld für zuletzt geöffnete Events. Die IDs leben stattdessen in
// `db.settings` — dem bestehenden additiven Ablageort für kleine Feature-
// Flags (Muster: `settings.freigaben?`, ebenso `EventPinService.ts` →
// `settings.kalenderGepinnt?`).
//
// ⚠️ AUSSTEHEND für die Integration: `Settings` in schema.ts braucht das
// optionale Feld `kalenderZuletztGeoeffnet?: string[]`. Bis dahin greift
// dieser Service defensiv über `(db.settings as any).kalenderZuletztGeoeffnet`,
// damit er schon jetzt typsicher (`tsc -b`) baut, ohne schema.ts zu verändern.

import type { DB } from "../../../../database/schema";

/** Maximale Anzahl gemerkter Event-IDs (verhindert unbegrenztes Wachstum). */
const MAX_EINTRAEGE = 8;

/** Liest die zuletzt geöffneten Event-IDs (neueste zuerst), niemals `undefined`. */
export function leseZuletztGeoeffnet(db: DB): string[] {
  const liste = (db.settings as any).kalenderZuletztGeoeffnet;
  return Array.isArray(liste) ? liste : [];
}

/**
 * Mutator: vermerkt, dass ein Event zum Bearbeiten geöffnet wurde.
 * Schiebt die ID an den Anfang der Liste, entfernt ein evtl. älteres
 * Duplikat und kappt die Liste bei `MAX_EINTRAEGE` (Muster wie
 * `pinToggle` in `EventPinService.ts` — `(db: DB) => void`).
 */
export function vermerkeGeoeffnet(eventId: string): (db: DB) => void {
  return (db: DB) => {
    const settings = db.settings as any;
    const aktuell: string[] = Array.isArray(settings.kalenderZuletztGeoeffnet)
      ? settings.kalenderZuletztGeoeffnet
      : [];
    const ohneDuplikat = aktuell.filter((id) => id !== eventId);
    settings.kalenderZuletztGeoeffnet = [eventId, ...ohneDuplikat].slice(
      0,
      MAX_EINTRAEGE
    );
  };
}
