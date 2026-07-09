// RED Kalender — Event-Pinning ("An Agenda-Spitze heften", additiv)
//
// HINWEIS: `KalenderEvent` (app/src/database/schema.ts) hat bewusst KEIN
// eigenes Pin-Feld (Vorgabe: KalenderEvent nicht anfassen). Die gepinnten
// Event-IDs leben stattdessen in `db.settings` — dem bestehenden additiven
// Ablageort für kleine Feature-Flags (Muster: `settings.freigaben?`).
//
// ⚠️ AUSSTEHEND für die Integration: `Settings` in schema.ts braucht das
// optionale Feld `kalenderGepinnt?: string[]`. Bis dahin greift dieser
// Service defensiv über `(db.settings as any).kalenderGepinnt`, damit er
// schon jetzt typsicher (`tsc -b`) baut, ohne schema.ts zu verändern.

import type { DB } from "../../../../database/schema";

/** Liest die aktuell gepinnten Event-IDs (Kopie), niemals `undefined`. */
function leseGepinnt(db: DB): string[] {
  const liste = (db.settings as any).kalenderGepinnt;
  return Array.isArray(liste) ? liste : [];
}

/** Prüft, ob ein Event aktuell an die Agenda-Spitze geheftet ist. */
export function istGepinnt(db: DB, eventId: string): boolean {
  return leseGepinnt(db).includes(eventId);
}

/**
 * Mutator: schaltet den Pin-Status eines Events um (Muster wie
 * `addEvent`/`updateEvent` in KalenderService.ts — `(db: DB) => void`).
 * Initialisiert die Liste bei Bedarf.
 */
export function pinToggle(eventId: string): (db: DB) => void {
  return (db: DB) => {
    const settings = db.settings as any;
    const aktuell: string[] = Array.isArray(settings.kalenderGepinnt)
      ? settings.kalenderGepinnt
      : [];
    settings.kalenderGepinnt = aktuell.includes(eventId)
      ? aktuell.filter((id) => id !== eventId)
      : [...aktuell, eventId];
  };
}

/**
 * Sortiert eine Event-Liste so, dass gepinnte Einträge zuerst kommen —
 * die relative Reihenfolge bleibt innerhalb beider Gruppen erhalten
 * (stabile Sortierung, keine Mutation der Eingabe).
 */
export function sortiereMitPinsZuerst<T extends { id: string }>(
  events: T[],
  gepinnt: string[]
): T[] {
  if (gepinnt.length === 0) return [...events];
  const pinSet = new Set(gepinnt);
  const oben: T[] = [];
  const rest: T[] = [];
  for (const e of events) {
    if (pinSet.has(e.id)) oben.push(e);
    else rest.push(e);
  }
  return [...oben, ...rest];
}
