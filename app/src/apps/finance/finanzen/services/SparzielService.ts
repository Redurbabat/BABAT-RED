import type { DB, SparZiel } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

export function addSparziel(name: string, ziel: number, monatlich?: number, emoji?: string) {
  return (db: DB) => {
    if (!db.finanzenExtra.sparZiele) db.finanzenExtra.sparZiele = [];
    db.finanzenExtra.sparZiele.push({ id: uid(), name, ziel, aktuell: 0, monatlich: monatlich || undefined, emoji: emoji?.trim() || undefined });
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

const MONATE_KURZ = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

/** Zieldatum-Prognose (500er #256): „bei 200/Mt: Mai 27" — rein abgeleitet aus
 * monateBisZiel, kein gespeichertes Datum. */
export function prognoseLabel(z: SparZiel, heute = new Date()): string | null {
  const rest = monateBisZiel(z);
  if (rest === null) return null;
  const d = new Date(heute.getFullYear(), heute.getMonth() + rest, 1);
  return `${MONATE_KURZ[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`;
}

export function deleteSparziel(id: string) {
  return (db: DB) => {
    db.finanzenExtra.sparZiele = (db.finanzenExtra.sparZiele || []).filter((x) => x.id !== id);
  };
}
