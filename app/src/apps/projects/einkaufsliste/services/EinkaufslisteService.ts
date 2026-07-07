import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export function addEinkauf(name: string, menge: string, kat: string) {
  return (db: DB) => {
    db.einkaufsliste.push({ id: uid(), name, menge, kat, done: false });
  };
}

export function toggleEinkauf(id: string) {
  return (db: DB) => {
    const i = db.einkaufsliste.find((x) => x.id === id);
    if (i) i.done = !i.done;
  };
}

export function deleteEinkauf(id: string) {
  return (db: DB) => {
    db.einkaufsliste = db.einkaufsliste.filter((x) => x.id !== id);
  };
}

export function clearEinkauf() {
  return (db: DB) => {
    db.einkaufsliste = db.einkaufsliste.filter((i) => !i.done);
  };
}
