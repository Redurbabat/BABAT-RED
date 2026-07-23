// FeiertageService — Schweizer Feiertage eines Jahres berechnen.
// REIN (keine React, kein Speicher). Ostern via Anonymous Gregorian (Meeus).

export interface OsterDatum {
  monat: number;
  tag: number;
}

export interface Feiertag {
  name: string;
  datum: string; // ISO "YYYY-MM-DD"
  beweglich: boolean;
}

/** Gregorianischer Oster-Algorithmus (Anonymous Gregorian / Meeus). */
export function ostern(jahr: number): OsterDatum {
  const a = jahr % 19;
  const b = Math.floor(jahr / 100);
  const c = jahr % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const monat = Math.floor((h + l - 7 * m + 114) / 31);
  const tag = ((h + l - 7 * m + 114) % 31) + 1;
  return { monat, tag };
}

/** ISO "YYYY-MM-DD" aus einem Date (lokale Mitternacht, kein UTC-Shift). */
function isoOf(datum: Date): string {
  const j = datum.getFullYear();
  const mo = String(datum.getMonth() + 1).padStart(2, "0");
  const t = String(datum.getDate()).padStart(2, "0");
  return `${j}-${mo}-${t}`;
}

/** Verschiebt ein Basis-Datum (Jahr/Monat/Tag, Monat 1-basiert) um n Tage und liefert ISO. */
function addTage(jahr: number, monat: number, tag: number, n: number): string {
  const basis = new Date(jahr, monat - 1, tag);
  basis.setDate(basis.getDate() + n);
  return isoOf(basis);
}

/** Alle Schweizer Feiertage eines Jahres, aufsteigend nach Datum sortiert. */
export function feiertage(jahr: number): Feiertag[] {
  const o = ostern(jahr);
  const feste: Feiertag[] = [
    { name: "Neujahr", datum: `${jahr}-01-01`, beweglich: false },
    { name: "Berchtoldstag", datum: `${jahr}-01-02`, beweglich: false },
    { name: "Tag der Arbeit", datum: `${jahr}-05-01`, beweglich: false },
    { name: "Nationalfeiertag", datum: `${jahr}-08-01`, beweglich: false },
    { name: "Weihnachten", datum: `${jahr}-12-25`, beweglich: false },
    { name: "Stephanstag", datum: `${jahr}-12-26`, beweglich: false },
  ];
  const beweglich: Feiertag[] = [
    { name: "Karfreitag", datum: addTage(jahr, o.monat, o.tag, -2), beweglich: true },
    { name: "Ostermontag", datum: addTage(jahr, o.monat, o.tag, 1), beweglich: true },
    { name: "Auffahrt", datum: addTage(jahr, o.monat, o.tag, 39), beweglich: true },
    { name: "Pfingstmontag", datum: addTage(jahr, o.monat, o.tag, 50), beweglich: true },
  ];
  return [...feste, ...beweglich].sort((a, b) => a.datum.localeCompare(b.datum));
}
