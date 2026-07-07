import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export function addSparziel(name: string, ziel: number) {
  return (db: DB) => {
    if (!db.finanzenExtra.sparZiele) db.finanzenExtra.sparZiele = [];
    db.finanzenExtra.sparZiele.push({ id: uid(), name, ziel, aktuell: 0 });
  };
}

export function addToSparziel(id: string, betrag: number) {
  return (db: DB) => {
    const z = (db.finanzenExtra.sparZiele || []).find((x) => x.id === id);
    if (!z) return;
    z.aktuell = Math.min(z.ziel, z.aktuell + betrag);
  };
}

export function deleteSparziel(id: string) {
  return (db: DB) => {
    db.finanzenExtra.sparZiele = (db.finanzenExtra.sparZiele || []).filter((x) => x.id !== id);
  };
}
