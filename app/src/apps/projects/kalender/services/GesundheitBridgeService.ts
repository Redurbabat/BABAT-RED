import type { DB, KalenderEvent } from "../../../../database/schema";

/**
 * Leitet virtuelle Kalender-Einträge aus Gesundheitsdaten ab (rein lesend, kein
 * Mutieren von db, kein Schreiben in db.kalender).
 *
 * Rechercheergebnis (2026-07-09): `DB["gesundheit"]` (Interface `Gesundheit` in
 * database/schema.ts) enthält NUR `gewicht`/`schlaf`/`blutdruck`/`wasser`
 * (jeweils reine Tages-Logs ohne Zukunfts-/Termin-Charakter) sowie
 * `medikamente?: unknown[]` — dieses Feld ist komplett untypisiert, wird
 * codebaseweit an KEINER Stelle befüllt oder gelesen (weder in
 * GesundheitService.ts/HealthOsService.ts noch in der GesundheitView) und hat
 * daher keine verlässliche Datumsstruktur (kein bekanntes `datum`/`termin`-Feld).
 * `app/src/apps/health/gesundheit/` (Service + Views) wurde durchsucht: keine
 * Arzttermine, keine Medikamentenpläne mit festen Uhrzeiten/Daten. Damit gibt es
 * aktuell KEIN konfident identifizierbares datiertes Gesundheitsfeld, aus dem
 * sich echte Kalender-Termine ableiten ließen — die Funktion gibt daher bewusst
 * `[]` zurück, statt ein Feld zu erfinden. Sobald z. B. ein typisiertes
 * `Arzttermin { id, datum, uhrzeit, beschreibung }` oder ein befülltes
 * `medikamente`-Schema existiert, kann hier ein echter Mapping-Zweig ergänzt
 * werden (Muster: `id: "gsh_" + quelle.id`, `title: "❤️ " + beschreibung`).
 */
export function healthEventsAsEvents(db: DB): KalenderEvent[] {
  void db;
  return [];
}
