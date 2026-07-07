import type { DB, Erinnerung } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export function addErinnerung(text: string, datum: string, zeit: string, repeat: Erinnerung["repeat"]) {
  return (db: DB) => {
    const dt = new Date(`${datum}T${zeit}`);
    db.erinnerungen.push({ id: uid(), text, zeit: dt.getTime(), repeat, erledigt: false });
  };
}

export function erledigtErinnerung(id: string) {
  return (db: DB) => {
    const e = db.erinnerungen.find((x) => x.id === id);
    if (e) e.erledigt = true;
  };
}

export function deleteErinnerung(id: string) {
  return (db: DB) => {
    db.erinnerungen = db.erinnerungen.filter((x) => x.id !== id);
  };
}
