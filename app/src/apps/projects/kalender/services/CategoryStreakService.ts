import type { KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

export interface KategorieStreakErgebnis {
  aktuelleStreak: number;
  laengsteStreak: number;
}

/**
 * Baut die Menge aller Kalendertage (ISO-Strings), die mindestens einen Termin
 * der gewünschten Kategorie (`catId`) haben. Mehrtägige Termine (date..endDate)
 * werden Tag für Tag aufgefüllt, damit eine Serie über den gesamten Zeitraum
 * eines mehrtägigen Termins hinweg zählt. Ungültige/leere Datumsangaben werden
 * übersprungen; ein kaputtes endDate (< date oder nicht parsbar) fällt einfach
 * auf den Einzeltag date zurück.
 */
function tageMitKategorieTerminen(events: KalenderEvent[], catId: string): Set<string> {
  const tage = new Set<string>();
  for (const ev of events) {
    if (ev.catId !== catId) continue;
    if (!ev.date) continue;
    tage.add(ev.date);
    if (ev.endDate && ev.endDate > ev.date) {
      const start = new Date(ev.date);
      const ende = new Date(ev.endDate);
      if (Number.isNaN(start.getTime()) || Number.isNaN(ende.getTime())) continue;
      const d = new Date(start);
      d.setDate(d.getDate() + 1);
      while (d.getTime() <= ende.getTime()) {
        tage.add(iso(d));
        d.setDate(d.getDate() + 1);
      }
    }
  }
  return tage;
}

/**
 * Berechnet die aktuelle Serie (rückwärts ab `today`, inklusive) und die
 * längste je erreichte Serie aufeinanderfolgender Tage mit Terminen EINER
 * bestimmten Kategorie (`catId`), z. B. "5 Tage in Folge mit einem
 * Sport-Termin". Rein/deterministisch: `today` wird übergeben, nicht via
 * Date.now() ermittelt.
 */
export function berechneKategorieStreak(
  events: KalenderEvent[],
  catId: string,
  today: string,
): KategorieStreakErgebnis {
  const tage = tageMitKategorieTerminen(events, catId);

  let aktuelleStreak = 0;
  if (tage.has(today)) {
    const d = new Date(today);
    while (tage.has(iso(d))) {
      aktuelleStreak += 1;
      d.setDate(d.getDate() - 1);
    }
  }

  const sortiert = Array.from(tage).sort();
  let laengsteStreak = 0;
  let lauf = 0;
  let vorher: Date | null = null;
  for (const tag of sortiert) {
    const aktuell = new Date(tag);
    if (vorher) {
      const naechster = new Date(vorher);
      naechster.setDate(naechster.getDate() + 1);
      lauf = iso(naechster) === tag ? lauf + 1 : 1;
    } else {
      lauf = 1;
    }
    if (lauf > laengsteStreak) laengsteStreak = lauf;
    vorher = aktuell;
  }

  return { aktuelleStreak, laengsteStreak };
}
