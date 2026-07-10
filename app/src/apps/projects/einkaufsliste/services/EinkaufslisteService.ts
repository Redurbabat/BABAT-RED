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

/** ± Mengen-Stepper (500er #329): führende Zahl in der Menge hoch-/runterzählen.
 * „2 kg" → „3 kg"; leere Menge startet bei 1; Minimum 1. */
export function stepMenge(id: string, delta: 1 | -1) {
  return (db: DB) => {
    const it = db.einkaufsliste.find((x) => x.id === id);
    if (!it) return;
    const m = (it.menge || "").trim();
    const match = m.match(/^(\d+)\s*(.*)$/);
    const n = match ? parseInt(match[1]) : 1;
    const rest = match ? (match[2] ? " " + match[2] : "") : (m ? " " + m : "");
    it.menge = `${Math.max(1, n + delta)}${rest}`;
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
