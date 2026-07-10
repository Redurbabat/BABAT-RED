import type { DB, Medikament } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 💊 Medikamente mit Vorrat-Zähler (500er #280) — Erinnerungshilfe,
 * KEINE medizinische Beratung. „Reicht bis" REIN abgeleitet.
 * ============================================================ */

export function medikamente(db: DB): Medikament[] {
  return db.gesundheit.medikamente || [];
}

export function addMedikament(name: string, proTag: number, vorrat: number, dosis?: string) {
  return (db: DB) => {
    if (!db.gesundheit.medikamente) db.gesundheit.medikamente = [];
    db.gesundheit.medikamente.push({
      id: uid(),
      name: name.trim(),
      dosis: dosis?.trim() || undefined,
      proTag: Math.max(0.5, proTag),
      vorrat: Math.max(0, vorrat),
    });
  };
}

export function deleteMedikament(id: string) {
  return (db: DB) => {
    db.gesundheit.medikamente = medikamente(db).filter((m) => m.id !== id);
  };
}

export function setzeVorrat(id: string, vorrat: number) {
  return (db: DB) => {
    const m = medikamente(db).find((x) => x.id === id);
    if (m) m.vorrat = Math.max(0, vorrat);
  };
}

/** "Heute genommen": zieht eine Tagesdosis vom Vorrat ab (nie unter 0). */
export function nimmTagesdosis(id: string) {
  return (db: DB) => {
    const m = medikamente(db).find((x) => x.id === id);
    if (m) m.vorrat = Math.max(0, Math.round((m.vorrat - m.proTag) * 100) / 100);
  };
}

/** Verbleibende Tage bei aktueller Tagesdosis (null = kein Verbrauch). */
export function reichtTage(m: Medikament): number | null {
  if (!m.proTag || m.proTag <= 0) return null;
  return Math.floor(m.vorrat / m.proTag);
}

/** "Reicht bis"-Datum, REIN abgeleitet aus Vorrat/Tagesdosis. */
export function reichtBis(m: Medikament, heute = new Date()): string | null {
  const tage = reichtTage(m);
  if (tage === null) return null;
  return iso(new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() + tage));
}
