import type { DB, Schuld } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

export function addSchuld(name: string, betrag: number, typ: "ich" | "mir") {
  return (db: DB) => {
    if (!db.finanzenExtra.schulden) db.finanzenExtra.schulden = [];
    db.finanzenExtra.schulden.push({ id: uid(), name, betrag, typ, date: iso(new Date()) });
  };
}

/** Als bezahlt markieren — bleibt als Historie sichtbar, zählt aber nicht mehr
 * in die offenen Summen. Endgültiges Löschen bleibt über deleteSchuld möglich. */
export function markiereBezahlt(id: string) {
  return (db: DB) => {
    const s = (db.finanzenExtra.schulden || []).find((x) => x.id === id);
    if (!s) return;
    s.bezahlt = true;
    s.bezahltAm = iso(new Date());
  };
}

export function deleteSchuld(id: string) {
  return (db: DB) => {
    db.finanzenExtra.schulden = (db.finanzenExtra.schulden || []).filter((x) => x.id !== id);
  };
}

export interface SchuldenTotals {
  ichSchulde: number;
  mirGeschuldet: number;
}

/** Nur offene (unbezahlte) Schulden fließen in die Summen ein. */
export function computeSchuldenTotals(schulden: Schuld[]): SchuldenTotals {
  const offen = schulden.filter((x) => !x.bezahlt);
  const ichSchulde = offen.filter((x) => x.typ === "ich").reduce((s, x) => s + x.betrag, 0);
  const mirGeschuldet = offen.filter((x) => x.typ === "mir").reduce((s, x) => s + x.betrag, 0);
  return { ichSchulde, mirGeschuldet };
}
