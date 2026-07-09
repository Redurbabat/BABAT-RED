import type { DB, SparZiel } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

export function addSparziel(name: string, ziel: number, monatlich?: number) {
  return (db: DB) => {
    if (!db.finanzenExtra.sparZiele) db.finanzenExtra.sparZiele = [];
    db.finanzenExtra.sparZiele.push({ id: uid(), name, ziel, aktuell: 0, monatlich: monatlich || undefined });
  };
}

export function addToSparziel(id: string, betrag: number) {
  return (db: DB) => {
    const z = (db.finanzenExtra.sparZiele || []).find((x) => x.id === id);
    if (!z) return;
    z.aktuell = Math.min(z.ziel, z.aktuell + betrag);
    z.letzteEinzahlungYm = iso(new Date()).slice(0, 7);
  };
}

export function setzeSparplan(id: string, monatlich: number) {
  return (db: DB) => {
    const z = (db.finanzenExtra.sparZiele || []).find((x) => x.id === id);
    if (!z) return;
    z.monatlich = monatlich > 0 ? monatlich : undefined;
  };
}

/** Sparplan-Rate ist diesen Monat noch offen (Plan gesetzt, Ziel nicht erreicht,
 * in diesem Monat noch nichts eingezahlt). */
export function sparplanFaellig(z: SparZiel, ym = iso(new Date()).slice(0, 7)): boolean {
  return !!z.monatlich && z.aktuell < z.ziel && z.letzteEinzahlungYm !== ym;
}

/** Verbleibende Monate bis zum Ziel bei planmäßiger Einzahlung. */
export function monateBisZiel(z: SparZiel): number | null {
  if (!z.monatlich || z.monatlich <= 0 || z.aktuell >= z.ziel) return null;
  return Math.ceil((z.ziel - z.aktuell) / z.monatlich);
}

export function deleteSparziel(id: string) {
  return (db: DB) => {
    db.finanzenExtra.sparZiele = (db.finanzenExtra.sparZiele || []).filter((x) => x.id !== id);
  };
}
