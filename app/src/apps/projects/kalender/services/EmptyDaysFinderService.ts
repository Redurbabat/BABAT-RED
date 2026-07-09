import type { KalenderEvent } from "../../../../database/schema";

/**
 * EmptyDaysFinderService — findet lange Lücken ohne Termine im Kalender.
 * Kann auf ruhige Phasen hinweisen (positiv) oder auf vergessene Planung
 * (Denkanstoß) — die UI (EmptyDaysWidget) rahmt das bewusst neutral/positiv.
 *
 * Bekannte Vereinfachung: Mehrtägige Termine (über `endDate`) werden HIER
 * NICHT über ihre gesamte Spanne expandiert — jeder Termin belegt nur den
 * Tag seines `date`-Felds. Für die Lücken-Suche ist das ausreichend genau
 * (ein mehrtägiger Termin hat i. d. R. auch an Folgetagen weitere Einträge
 * oder ist bewusst kurz); eine vollständige Spannen-Expansion wäre ein
 * separater, größerer Baustein.
 */

export interface LeereZeitspanne {
  von: string;
  bis: string;
  anzahlTage: number;
}

/** Erzeugt YYYY-MM-DD für jeden Tag von vonDatum bis bisDatum (inklusive), deterministisch. */
function tagesListe(vonDatum: string, bisDatum: string): string[] {
  const tage: string[] = [];
  const start = parseIsoDatum(vonDatum);
  const ende = parseIsoDatum(bisDatum);
  if (!start || !ende) return tage;

  const cursor = new Date(Date.UTC(start.jahr, start.monat - 1, start.tag));
  const endeUtc = new Date(Date.UTC(ende.jahr, ende.monat - 1, ende.tag));

  while (cursor.getTime() <= endeUtc.getTime()) {
    tage.push(formatIsoDatum(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return tage;
}

function parseIsoDatum(datum: string): { jahr: number; monat: number; tag: number } | null {
  const teile = /^(\d{4})-(\d{2})-(\d{2})/.exec(datum);
  if (!teile) return null;
  return { jahr: Number(teile[1]), monat: Number(teile[2]), tag: Number(teile[3]) };
}

function formatIsoDatum(d: Date): string {
  const jahr = d.getUTCFullYear();
  const monat = String(d.getUTCMonth() + 1).padStart(2, "0");
  const tag = String(d.getUTCDate()).padStart(2, "0");
  return `${jahr}-${monat}-${tag}`;
}

/**
 * Findet alle zusammenhängenden Zeitspannen von mindestens `minTage` Tagen
 * ohne einen einzigen Termin, innerhalb [vonDatum, bisDatum] (inklusive).
 */
export function findeLeereZeitspannen(
  events: KalenderEvent[],
  vonDatum: string,
  bisDatum: string,
  minTage = 3
): LeereZeitspanne[] {
  const alleTage = tagesListe(vonDatum, bisDatum);
  if (alleTage.length === 0) return [];

  const belegteTage = new Set<string>();
  for (const ev of events) {
    if (ev && typeof ev.date === "string" && ev.date) {
      belegteTage.add(ev.date.slice(0, 10));
    }
  }

  const ergebnis: LeereZeitspanne[] = [];
  let laufVon: string | null = null;
  let laufLaenge = 0;

  const schliesseLauf = () => {
    if (laufVon !== null && laufLaenge >= minTage) {
      const bis = alleTage[alleTage.indexOf(laufVon) + laufLaenge - 1];
      ergebnis.push({ von: laufVon, bis, anzahlTage: laufLaenge });
    }
    laufVon = null;
    laufLaenge = 0;
  };

  for (const tag of alleTage) {
    if (belegteTage.has(tag)) {
      schliesseLauf();
    } else {
      if (laufVon === null) laufVon = tag;
      laufLaenge += 1;
    }
  }
  schliesseLauf();

  return ergebnis;
}
