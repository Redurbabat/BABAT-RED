import type { DB, ArztTermin } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 🩺 Impf-/Arzttermine-Liste (500er #286) — einfache Vorsorge-Liste
 * (Zahnarzt, Impfauffrischung, Check-up). Kein Kalender-Ersatz.
 * ============================================================ */

export function arztTermine(db: DB): ArztTermin[] {
  return db.gesundheit.arztTermine || [];
}

export function addArztTermin(art: string, datum: string, notiz?: string) {
  return (db: DB) => {
    if (!db.gesundheit.arztTermine) db.gesundheit.arztTermine = [];
    db.gesundheit.arztTermine.push({ id: uid(), art: art.trim(), datum, notiz: notiz?.trim() || undefined });
  };
}

export function toggleArztTermin(id: string) {
  return (db: DB) => {
    const t = arztTermine(db).find((x) => x.id === id);
    if (t) t.erledigt = !t.erledigt;
  };
}

export function deleteArztTermin(id: string) {
  return (db: DB) => {
    db.gesundheit.arztTermine = arztTermine(db).filter((x) => x.id !== id);
  };
}

/** Offene Termine, sortiert: überfällige zuerst, dann nach Datum. */
export function offeneArztTermine(db: DB): ArztTermin[] {
  return arztTermine(db)
    .filter((t) => !t.erledigt)
    .sort((a, b) => a.datum.localeCompare(b.datum));
}

export function istUeberfaellig(t: ArztTermin, heute = iso(new Date())): boolean {
  return !t.erledigt && t.datum < heute;
}
