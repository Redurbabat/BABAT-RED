import type { DB } from "./schema";

/* ============================================================
 * ❄️ Eingefrorene Bereiche (Master-Audit Nr. 31)
 *
 * Bei Nr. 30 las genau EINE Ansicht die Dokument-Metadaten — dort konnte der
 * Lesepfad einfach auf IndexedDB umgestellt werden. Die Gym-Logs haben **22
 * Lesestellen in 6 Modulen** (Statistik, Progression, Rotation, Fitness,
 * Kalender-Brücke), alle synchron über `leseGymLogs(db)`. IndexedDB ist
 * asynchron; ein Umbau aller 22 Stellen würde genau die Rotationslogik
 * anfassen, die das Audit als „NICHT ANFASSEN“ markiert.
 *
 * Deshalb dieser Weg: Die Liste lebt im Arbeitsspeicher **im DB-Objekt** —
 * alle Leser bleiben unverändert, das Neuzeichnen funktioniert wie bisher.
 * Nur beim Schreiben nach `localStorage` wird für einen migrierten Bereich der
 * **eingefrorene Originalwert** eingesetzt statt der gewachsenen Liste.
 *
 * Damit gilt weiterhin, was `docs/audit/MIGRATIONSVERFAHREN.md` zusichert:
 * Das Original bleibt Zeichen für Zeichen so liegen, wie es zum Zeitpunkt der
 * Migration war — es wächst nur nicht mehr mit. Gelöscht wird es erst mit der
 * gesondert freigegebenen Bereinigung (Nr. 42).
 * ============================================================ */

/** Ein migrierter Bereich: Markername + Pfad im DB-Objekt. */
export interface EingefrorenerBereich {
  /** Marker-Schlüssel in `db.migrationen`. */
  name: string;
  /** Pfad zur Liste, z. B. ["redOs", "gym", "logs"]. */
  pfad: readonly string[];
}

export const EINGEFRORENE_BEREICHE: readonly EingefrorenerBereich[] = [
  { name: "gymLogs", pfad: ["redOs", "gym", "logs"] },
];

/** Werte, wie sie beim Start im gespeicherten Payload standen. */
const eingefroren = new Map<string, unknown>();

function lies(wurzel: unknown, pfad: readonly string[]): unknown {
  let knoten: unknown = wurzel;
  for (const teil of pfad) {
    if (!knoten || typeof knoten !== "object") return undefined;
    knoten = (knoten as Record<string, unknown>)[teil];
  }
  return knoten;
}

/** Setzt einen Wert, ohne fehlende Zwischenebenen zu erfinden. Gibt `false`
 * zurück, wenn der Pfad nicht existiert — dann gibt es nichts zu tauschen. */
function setze(wurzel: unknown, pfad: readonly string[], wert: unknown): boolean {
  let knoten: unknown = wurzel;
  for (const teil of pfad.slice(0, -1)) {
    if (!knoten || typeof knoten !== "object") return false;
    knoten = (knoten as Record<string, unknown>)[teil];
  }
  if (!knoten || typeof knoten !== "object") return false;
  (knoten as Record<string, unknown>)[pfad[pfad.length - 1]] = wert;
  return true;
}

/**
 * Einmal beim Laden: festhalten, wie die Bereiche im gespeicherten Payload
 * aussehen. Genau dieser Stand wird ab jetzt bei jedem Speichern zurück-
 * geschrieben — unabhängig davon, wie die Liste im Arbeitsspeicher wächst.
 */
export function friereEin(gespeichert: unknown): void {
  eingefroren.clear();
  for (const bereich of EINGEFRORENE_BEREICHE) {
    const wert = lies(gespeichert, bereich.pfad);
    if (wert !== undefined) eingefroren.set(bereich.name, wert);
  }
}

/** Nur für Tests: eingefrorenen Stand verwerfen. */
export function taueAuf(): void {
  eingefroren.clear();
}

export function eingefrorenerWert(name: string): unknown {
  return eingefroren.get(name);
}

/**
 * Setzt vor dem Serialisieren die eingefrorenen Werte ein und gibt die
 * verdrängten Live-Werte zurück. Der Aufrufer MUSS `tauscheZurueck` in einem
 * `finally` aufrufen — dazwischen darf nichts Asynchrones passieren, sonst
 * sähe ein Leser kurzzeitig die alte Liste.
 */
export function tauscheEingefrorenEin(db: DB): Array<[EingefrorenerBereich, unknown]> {
  const verdraengt: Array<[EingefrorenerBereich, unknown]> = [];
  for (const bereich of EINGEFRORENE_BEREICHE) {
    if (!istMigriert(db, bereich.name)) continue;
    const alt = eingefroren.get(bereich.name);
    if (alt === undefined) continue;
    const live = lies(db, bereich.pfad);
    if (setze(db, bereich.pfad, alt)) verdraengt.push([bereich, live]);
  }
  return verdraengt;
}

export function tauscheZurueck(db: DB, verdraengt: Array<[EingefrorenerBereich, unknown]>): void {
  for (const [bereich, live] of verdraengt) setze(db, bereich.pfad, live);
}

/** Bewusst hier dupliziert statt aus `migrationRunner` importiert: Der Store
 * darf nicht vom Migrations-Werkzeug abhängen (Zyklus store → runner → store). */
function istMigriert(db: DB, name: string): boolean {
  return db.migrationen?.[name] === "kopiert";
}
