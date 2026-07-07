import type { AutoEintrag, DB } from "../../../../database/schema";
import { uid } from "../../../../database/store";

export interface NeuerAutoEintrag {
  typ: AutoEintrag["typ"];
  datum: string;
  km: number;
  kosten: number;
  liter: number;
  notiz: string;
}

export function addAutoEintrag(input: NeuerAutoEintrag) {
  return (db: DB) => {
    if (input.km) db.autoTracking.fahrzeug.km = input.km;
    db.autoTracking.eintraege.push({
      id: uid(),
      typ: input.typ,
      datum: input.datum,
      kmStand: input.km || 0,
      kosten: input.kosten,
      liter: input.liter,
      notiz: input.notiz,
    });
  };
}

export function deleteAutoEintrag(id: string) {
  return (db: DB) => {
    db.autoTracking.eintraege = db.autoTracking.eintraege.filter((x) => x.id !== id);
  };
}

export function updateFahrzeug(name: string, kennzeichen: string, km: number) {
  return (db: DB) => {
    db.autoTracking.fahrzeug.name = name;
    db.autoTracking.fahrzeug.kennzeichen = kennzeichen;
    if (km) db.autoTracking.fahrzeug.km = km;
  };
}
