import type { Buch, DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

export interface NeuesBuch {
  titel: string;
  autor: string;
  status: Buch["status"];
  seiten: number;
  bew: number;
  notiz: string;
}

export function addBuch(input: NeuesBuch) {
  return (db: DB) => {
    db.buecher.push({
      id: uid(),
      titel: input.titel,
      autor: input.autor,
      status: input.status || "liste",
      seiten: input.seiten || 0,
      bew: input.bew || 0,
      notiz: input.notiz,
      date: iso(new Date()),
    });
  };
}

export function deleteBuch(id: string) {
  return (db: DB) => {
    db.buecher = db.buecher.filter((x) => x.id !== id);
  };
}

export function updateBuchStatus(id: string, status: Buch["status"]) {
  return (db: DB) => {
    const b = db.buecher.find((x) => x.id === id);
    if (b) b.status = status;
  };
}
