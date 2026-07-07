import type { DB, Schuld } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

export function addSchuld(name: string, betrag: number, typ: "ich" | "mir") {
  return (db: DB) => {
    if (!db.finanzenExtra.schulden) db.finanzenExtra.schulden = [];
    db.finanzenExtra.schulden.push({ id: uid(), name, betrag, typ, date: iso(new Date()) });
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

export function computeSchuldenTotals(schulden: Schuld[]): SchuldenTotals {
  const ichSchulde = schulden.filter((x) => x.typ === "ich").reduce((s, x) => s + x.betrag, 0);
  const mirGeschuldet = schulden.filter((x) => x.typ === "mir").reduce((s, x) => s + x.betrag, 0);
  return { ichSchulde, mirGeschuldet };
}
