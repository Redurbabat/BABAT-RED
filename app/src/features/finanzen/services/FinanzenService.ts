import type { DB, FinanzEintrag } from "../../../database/schema";
import { uid } from "../../../database/store";
import { iso } from "../../../utils/date";

export interface NeuerFinanzEintrag {
  betrag: number;
  typ: "ein" | "aus";
  kat: string;
  date: string;
  note: string;
}

export function addEintrag(input: NeuerFinanzEintrag) {
  return (db: DB) => {
    const eintrag: FinanzEintrag = {
      id: uid(),
      betrag: input.betrag,
      typ: input.typ,
      kat: input.kat,
      date: input.date || iso(new Date()),
      note: input.note,
      quelle: "manuell",
    };
    db.finanzen.eintraege.push(eintrag);
  };
}

export function deleteEintrag(id: string) {
  return (db: DB) => {
    db.finanzen.eintraege = db.finanzen.eintraege.filter((e) => e.id !== id);
  };
}

export function setBudget(budget: number) {
  return (db: DB) => {
    db.finanzen.budget = budget;
  };
}

export interface FinanzenTotals {
  einnahmen: number;
  ausgaben: number;
  bilanz: number;
}

export function computeTotals(eintraege: FinanzEintrag[]): FinanzenTotals {
  const einnahmen = eintraege
    .filter((e) => e.typ === "ein")
    .reduce((s, e) => s + e.betrag, 0);
  const ausgaben = eintraege
    .filter((e) => e.typ === "aus")
    .reduce((s, e) => s + e.betrag, 0);
  return { einnahmen, ausgaben, bilanz: einnahmen - ausgaben };
}
