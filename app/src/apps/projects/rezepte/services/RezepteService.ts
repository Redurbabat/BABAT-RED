import type { DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export interface NeuesRezept {
  name: string;
  kat: string;
  port: string;
  zeit: string;
  zutaten: string;
  anleitung: string;
}

export function addRezept(input: NeuesRezept) {
  return (db: DB) => {
    db.rezepte.push({ id: uid(), ...input });
  };
}

export function deleteRezept(id: string) {
  return (db: DB) => {
    db.rezepte = db.rezepte.filter((r) => r.id !== id);
  };
}
