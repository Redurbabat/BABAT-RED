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
  { name: "kalender", pfad: ["kalender"] },
  { name: "finanzEintraege", pfad: ["finanzen", "eintraege"] },
  { name: "notizen", pfad: ["redOs", "notizen"] },
  { name: "baustelle", pfad: ["baustelle"] },
  { name: "autoTracking", pfad: ["autoTracking", "eintraege"] },
];

/* ---- Abgleich mit dem Zielspeicher -------------------------------------
 * Die Datensätze werden NICHT an den einzelnen Schreibstellen nach IndexedDB
 * gespiegelt. Das war der erste Entwurf und ist eine Falle: Beim Kalender gibt
 * es acht Schreibstellen in vier Modulen — eine übersehene hiesse, dass ein
 * Termin sichtbar erscheint, aber beim nächsten Start weg ist.
 *
 * Stattdessen wird nach JEDEM Speichervorgang der Zielspeicher an die Liste im
 * Arbeitsspeicher angeglichen: neu/geändert schreiben, verschwundene löschen.
 * Damit ist jeder Schreiber automatisch erfasst — auch die, die ich nicht
 * gefunden habe. */

export interface Satz { id: string }

export interface BereichsPersistenz {
  schreiben: (satz: Satz) => Promise<void>;
  loeschen: (id: string) => Promise<void>;
}

const persistenzen = new Map<string, BereichsPersistenz>();
/** Zuletzt in den Zielspeicher geschriebener Stand je Bereich (id → JSON). */
const zuletzt = new Map<string, Map<string, string>>();

/** Meldet den Zielspeicher an. Wird vom Start-Schritt des Bereichs aufgerufen,
 * NACHDEM der Stand aus IndexedDB gespiegelt wurde — vorher wäre der Abgleich
 * gegen eine noch leere Liste ein Löschbefehl für alles. */
export function meldeBereichsPersistenz(
  name: string,
  persistenz: BereichsPersistenz,
  vorhandeneIds: readonly Satz[],
): void {
  persistenzen.set(name, persistenz);
  zuletzt.set(name, new Map(vorhandeneIds.map((s) => [s.id, JSON.stringify(s)])));
}

/** Nur für Tests. */
export function vergissPersistenzen(): void {
  persistenzen.clear();
  zuletzt.clear();
}

/**
 * Gleicht den Zielspeicher an den Arbeitsspeicher an. Läuft nach dem
 * Speichervorgang und wirft nie — ein Fehler wird gemeldet, nicht verschluckt.
 */
export function synchronisiereBereiche(db: DB): void {
  for (const bereich of EINGEFRORENE_BEREICHE) {
    const persistenz = persistenzen.get(bereich.name);
    if (!persistenz || !istMigriert(db, bereich.name)) continue;
    const liste = lies(db, bereich.pfad);
    if (!Array.isArray(liste)) continue;
    const alt = zuletzt.get(bereich.name) ?? new Map<string, string>();
    const neu = new Map<string, string>();

    for (const satz of liste as Satz[]) {
      if (!satz || typeof satz.id !== "string") continue;
      const text = JSON.stringify(satz);
      neu.set(satz.id, text);
      if (alt.get(satz.id) === text) continue; // unverändert
      void persistenz.schreiben(satz).catch((e) => {
        console.error(`Bereich ${bereich.name}: Datensatz nicht gespeichert`, e);
      });
    }
    for (const id of alt.keys()) {
      if (neu.has(id)) continue;
      void persistenz.loeschen(id).catch((e) => {
        console.error(`Bereich ${bereich.name}: Datensatz nicht gelöscht`, e);
      });
    }
    zuletzt.set(bereich.name, neu);
  }
}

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
 * Nimmt die Datensätze aus dem Zielspeicher und **behält, was nur im
 * Arbeitsspeicher steht**.
 *
 * Es gibt ein schmales Zeitfenster zwischen „Marker gesetzt" und „Zielspeicher
 * angemeldet": Schreibt die App in diesem Moment (die Wissen-Ansicht sät zum
 * Beispiel beim Öffnen zwei Vorlagen), landet der Datensatz nur im
 * Arbeitsspeicher — der Abgleich läuft ja noch nicht. Würde das Spiegeln die
 * Liste dann stumpf ersetzen, wäre dieser Datensatz weg.
 *
 * Deshalb ersetzt das Spiegeln nie blind: Was das Ziel nicht kennt, bleibt
 * erhalten und wird beim ersten Abgleich nachgeschrieben.
 */
export function mitNachzueglern<T extends Satz>(
  ausZiel: readonly T[],
  imSpeicher: readonly T[] | undefined,
): T[] {
  if (!Array.isArray(imSpeicher) || !imSpeicher.length) return [...ausZiel];
  const bekannt = new Set(ausZiel.map((s) => s.id));
  const nachzuegler = imSpeicher.filter((s) => s && typeof s.id === "string" && !bekannt.has(s.id));
  return nachzuegler.length ? [...ausZiel, ...nachzuegler] : [...ausZiel];
}

/**
 * Bringt die aus IndexedDB geholten Datensätze in **dieselbe Reihenfolge**, die
 * die Liste vor der Migration hatte.
 *
 * Warum das nötig ist: `getAll()` liefert nach Schlüssel sortiert, die alte
 * Liste stand in Einfügereihenfolge. Die Summen ändern sich dadurch nicht —
 * aber die Anzeige: Buchungen mit gleichem Datum tauschten die Plätze. Gefunden
 * hat das der Finanz-Beleg, weil er die **angezeigten** Beträge der Reihe nach
 * vergleicht statt nur ihre Summe.
 *
 * Datensätze, die es vor der Migration noch nicht gab, kommen ans Ende — genau
 * dorthin, wo ein `push` sie auch abgelegt hätte.
 */
export function ordneWieOriginal<T extends Satz>(name: string, saetze: readonly T[]): T[] {
  const original = eingefroren.get(name);
  if (!Array.isArray(original)) return [...saetze];
  const rang = new Map<string, number>();
  original.forEach((satz, i) => {
    if (satz && typeof (satz as Satz).id === "string") rang.set((satz as Satz).id, i);
  });
  // `sort` ist stabil: Neue behalten ihre Reihenfolge aus dem Zielspeicher.
  return [...saetze].sort((a, b) => {
    const ra = rang.get(a.id);
    const rb = rang.get(b.id);
    if (ra !== undefined && rb !== undefined) return ra - rb;
    if (ra !== undefined) return -1;
    if (rb !== undefined) return 1;
    return 0;
  });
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

/**
 * Entfernt die Migrationsmarker der eingefrorenen Bereiche aus einem Payload
 * (Nr. 39). Nach dem Einspielen einer Sicherung ist der zurückgespielte Stand
 * massgeblich — nicht der Zielspeicher, der noch andere Datensätze enthält.
 * Ohne diesen Schritt zeigte die App nach dem Zurückspielen weiter die Daten aus
 * IndexedDB, und die Wiederherstellung wäre wirkungslos gewesen.
 */
export function loescheMarkerFuerEingefrorene(payload: string): string {
  let daten: unknown;
  try { daten = JSON.parse(payload); } catch { return payload; }
  if (!daten || typeof daten !== "object") return payload;
  const marker = (daten as { migrationen?: Record<string, unknown> }).migrationen;
  if (!marker || typeof marker !== "object") return payload;
  let geaendert = false;
  for (const bereich of EINGEFRORENE_BEREICHE) {
    if (bereich.name in marker) { delete marker[bereich.name]; geaendert = true; }
  }
  return geaendert ? JSON.stringify(daten) : payload;
}

/** Bewusst hier dupliziert statt aus `migrationRunner` importiert: Der Store
 * darf nicht vom Migrations-Werkzeug abhängen (Zyklus store → runner → store). */
function istMigriert(db: DB, name: string): boolean {
  return db.migrationen?.[name] === "kopiert";
}
