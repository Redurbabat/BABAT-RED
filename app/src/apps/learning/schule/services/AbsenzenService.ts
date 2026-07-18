/* ============================================================
 * 🚪 Absenzen — verpasste Lektionen je Fach (Schema-Feld `Fach.absenzen`,
 * 500er #159, war bisher ungenutzt). Mutatoren + reine Auswertungen. Additiv.
 * ============================================================ */
import type { DB, Fach } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export interface AbsenzMitFach {
  id: string;
  datum: string;
  grund?: string;
  fachId: string;
  fachName: string;
}

/** Absenz zu einem Fach eintragen (Liste selbstheilend anlegen). */
export function addAbsenz(fachId: string, datum: string, grund = "") {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === fachId);
    if (!f) return;
    if (!Array.isArray(f.absenzen)) f.absenzen = [];
    f.absenzen.push({ id: uid(), datum, ...(grund.trim() ? { grund: grund.trim() } : {}) });
  };
}

/** Absenz entfernen. */
export function deleteAbsenz(fachId: string, absenzId: string) {
  return (db: DB) => {
    const f = db.faecher.find((x) => x.id === fachId);
    if (!f || !f.absenzen) return;
    f.absenzen = f.absenzen.filter((a) => a.id !== absenzId);
  };
}

/** Alle Absenzen aller Fächer, flach mit Fachname. */
export function alleAbsenzen(faecher: Fach[]): AbsenzMitFach[] {
  return faecher.flatMap((f) => (f.absenzen ?? []).map((a) => ({ ...a, fachId: f.id, fachName: f.name })));
}

/** Gesamtzahl der Absenzen. */
export function absenzenGesamt(faecher: Fach[]): number {
  return faecher.reduce((s, f) => s + (f.absenzen?.length ?? 0), 0);
}

/** Absenzen je Fach, absteigend (nur Fächer mit ≥1 Absenz). */
export function absenzenProFach(faecher: Fach[]): { fachId: string; name: string; anzahl: number }[] {
  return faecher
    .map((f) => ({ fachId: f.id, name: f.name, anzahl: f.absenzen?.length ?? 0 }))
    .filter((x) => x.anzahl > 0)
    .sort((a, b) => b.anzahl - a.anzahl || a.name.localeCompare(b.name));
}

/** Absenzen je Monat (YYYY-MM), chronologisch. */
export function absenzenProMonat(faecher: Fach[]): { monat: string; anzahl: number }[] {
  const map = new Map<string, number>();
  for (const a of alleAbsenzen(faecher)) {
    if (!a.datum) continue;
    const key = a.datum.slice(0, 7);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([monat, anzahl]) => ({ monat, anzahl }));
}

/** Die jüngsten `n` Absenzen (nach Datum absteigend). */
export function letzteAbsenzen(faecher: Fach[], n = 5): AbsenzMitFach[] {
  return alleAbsenzen(faecher).sort((a, b) => (b.datum || "").localeCompare(a.datum || "")).slice(0, n);
}
