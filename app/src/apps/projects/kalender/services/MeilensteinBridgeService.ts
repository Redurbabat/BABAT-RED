import type { DB, KalenderEvent } from "../../../../database/schema";

/**
 * Verbindet Ziele/Meilensteine mit dem Kalender.
 *
 * Rein lesend/abgeleitet (keine Speicherung, keine Mutation von `db`).
 *
 * Befund: `Milestone` (schema.ts) hat NUR `{ txt: string; done: boolean }` —
 * kein Datumsfeld (weder eigenes `datum`/`date` noch ein Bezug auf ein
 * Ziel-Datum pro Meilenstein). Das übergeordnete `Ziel` hat zwar `frist`
 * (string | null), das ist aber die Zielfrist für das GANZE Ziel, nicht pro
 * Meilenstein — eine Ableitung "dieser Meilenstein liegt an diesem Tag" wäre
 * erfunden. Deshalb wird hier bewusst KEIN Datum zugeordnet und `[]`
 * zurückgegeben, statt ein Datum zu erfinden.
 *
 * Sobald `Milestone` ein echtes Datumsfeld bekommt (additiv, z. B. `datum?: string`),
 * kann diese Funktion befüllt werden, ohne die Signatur zu ändern.
 */
export function milestoneEventsAsEvents(db: DB): KalenderEvent[] {
  void db;
  return [];
}
