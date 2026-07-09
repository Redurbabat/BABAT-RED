import type { Feiertag } from "./KalenderService";
import { iso } from "../../../../utils/date";

export interface Brueckentag {
  datum: string;
  verbindet: string;
}

export function findeBrueckentage(feiertage: Feiertag[], jahr: number): Brueckentag[] {
  const treffer: Brueckentag[] = [];
  const gesehen = new Set<string>();

  const jahresFeiertage = feiertage.filter((f) => f.date.startsWith(String(jahr)));

  for (const feiertag of jahresFeiertage) {
    const datum = new Date(feiertag.date);
    const tag = datum.getDay();

    if (tag === 2) {
      const montag = new Date(feiertag.date);
      montag.setDate(montag.getDate() - 1);
      const datumStr = iso(montag);
      if (!gesehen.has(datumStr)) {
        gesehen.add(datumStr);
        treffer.push({ datum: datumStr, verbindet: feiertag.title });
      }
    } else if (tag === 4) {
      const freitag = new Date(feiertag.date);
      freitag.setDate(freitag.getDate() + 1);
      const datumStr = iso(freitag);
      if (!gesehen.has(datumStr)) {
        gesehen.add(datumStr);
        treffer.push({ datum: datumStr, verbindet: feiertag.title });
      }
    }
  }

  return treffer.sort((a, b) => a.datum.localeCompare(b.datum));
}
