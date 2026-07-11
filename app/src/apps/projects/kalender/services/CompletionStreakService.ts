import type { KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

export interface AbschlussStreak {
  aktuelleStreak: number;
  laengsteStreak: number;
}

/**
 * Gruppiert die übergebenen (bereits vergangenen) Termine nach Datum und
 * markiert jeden Tag als "erfolgreich", wenn er mindestens einen Termin hat
 * UND ausnahmslos jeder Termin an diesem Tag `status === "erledigt"` ist.
 * Ein einziger unmarkierter oder "verpasst"-Termin reisst den Tag raus.
 */
function erfolgstageAus(events: KalenderEvent[]): Set<string> {
  const proTag = new Map<string, KalenderEvent[]>();
  for (const ev of events) {
    if (!ev.date) continue;
    const liste = proTag.get(ev.date);
    if (liste) liste.push(ev);
    else proTag.set(ev.date, [ev]);
  }

  const erfolgstage = new Set<string>();
  for (const [tag, termine] of proTag) {
    if (termine.length > 0 && termine.every((t) => t.status === "erledigt")) {
      erfolgstage.add(tag);
    }
  }
  return erfolgstage;
}

/**
 * Berechnet die Abschluss-Serie: ein Tag zählt nur, wenn ALLE seine
 * (vergangenen) Termine als "erledigt" markiert sind (keiner "verpasst",
 * keiner unmarkiert). Strenger als die allgemeine Termin-Serie und die
 * kategorie-spezifische Serie.
 *
 * `aktuelleStreak` zählt rückwärts ab dem Tag VOR `heute` (gestern), da
 * `heute` selbst noch nicht vollständig vergangen sein kann. `pastEvents`
 * wird als bereits vergangenheits-gefiltert erwartet.
 * Rein/deterministisch: `heute` wird übergeben, nicht via Date.now() ermittelt.
 */
export function berechneAbschlussStreak(
  pastEvents: KalenderEvent[],
  heute: string
): AbschlussStreak {
  const erfolgstage = erfolgstageAus(pastEvents);

  let aktuelleStreak = 0;
  const start = new Date(heute);
  start.setDate(start.getDate() - 1);
  const d = new Date(start);
  while (erfolgstage.has(iso(d))) {
    aktuelleStreak += 1;
    d.setDate(d.getDate() - 1);
  }

  const sortiert = Array.from(erfolgstage).sort();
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
