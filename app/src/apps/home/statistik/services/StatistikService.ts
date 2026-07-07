import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { entryHours } from "../../../projects/baustelle/services/BaustelleService";
import { fachSchnitt } from "../../../learning/schule/services/SchuleService";
import { expandEvents } from "../../../projects/kalender/services/KalenderService";

const MON = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

export interface MonatsStunden {
  lbl: string;
  h: number;
}

export interface NotenVerteilung {
  g: number;
  c: number;
}

export interface FachZeile {
  name: string;
  color: string;
  anzahl: number;
  schnitt: number;
}

export interface Statistik {
  totalH: number;
  verdienst: number;
  lohn: number;
  avgNote: number;
  offeneHAs: number;
  offeneTodos: number;
  naechsteTermine: number;
  monatsDaten: MonatsStunden[];
  notenVerteilung: NotenVerteilung[];
  alleNotenAnzahl: number;
  faecher: FachZeile[];
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function computeStatistik(db: DB): Statistik {
  const totalH = (db.baustelle || []).reduce((s, e) => s + entryHours(e), 0);
  const lohn = db.settings.lohn || 0;

  // gewichteter Noten-Durchschnitt über alle Fächer
  let sw = 0, w = 0;
  (db.faecher || []).forEach((f) =>
    f.noten.forEach((n) => {
      const g = n.gewichtung || 1;
      sw += n.wert * g;
      w += g;
    })
  );
  const avgNote = w ? sw / w : 0;

  const offeneHAs = (db.hausaufgaben || []).filter((h) => !h.done).length;
  const offeneTodos = (db.todos || []).filter((t) => !t.done).length;

  const today = iso(new Date());
  const naechsteTermine = expandEvents(db.kalender || [], today, iso(addDays(new Date(), 30))).length;

  // monatliche Arbeitsstunden (letzte 6 Monate)
  const now = new Date();
  const monatsDaten: MonatsStunden[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const from = iso(d);
    const to = iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    const h = (db.baustelle || [])
      .filter((e) => e.datum >= from && e.datum <= to)
      .reduce((s, e) => s + entryHours(e), 0);
    monatsDaten.push({ lbl: MON[d.getMonth()], h });
  }

  // Notenverteilung
  const alleNoten: number[] = [];
  (db.faecher || []).forEach((f) => f.noten.forEach((n) => alleNoten.push(n.wert)));
  const notenVerteilung = [1, 2, 3, 4, 5, 6].map((g) => ({
    g,
    c: alleNoten.filter((n) => Math.round(n) === g).length,
  }));

  const faecher: FachZeile[] = (db.faecher || []).map((f) => ({
    name: f.name,
    color: f.color || "#4f5bd5",
    anzahl: f.noten.length,
    schnitt: fachSchnitt(f),
  }));

  return {
    totalH,
    verdienst: totalH * lohn,
    lohn,
    avgNote,
    offeneHAs,
    offeneTodos,
    naechsteTermine,
    monatsDaten,
    notenVerteilung,
    alleNotenAnzahl: alleNoten.length,
    faecher,
  };
}
