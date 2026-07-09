import { fmtDate } from "../../../../utils/date";
import type { TagZelle } from "./KalenderGridService";

const WOCHENTAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

function termine(n: number): string {
  return n === 1 ? "1 Termin" : `${n} Termine`;
}

function tage(n: number): string {
  if (n === 0) return "keinem Tag";
  if (n === 1) return "1 Tag";
  return `${n} Tagen`;
}

/**
 * Baut eine deterministische, template-basierte deutsche Zusammenfassung einer
 * Kalenderwoche (7 TagZelle-Einträge, Montag-Sonntag) — keine KI.
 */
export function buildWeeklySummary(tageDerWoche: TagZelle[]): string {
  const total = tageDerWoche.reduce((sum, t) => sum + t.events.length, 0);

  if (total === 0) {
    return "Diese Woche hast du keine Termine geplant.";
  }

  let busiestIndex = 0;
  let busiestCount = -1;
  for (let i = 0; i < tageDerWoche.length; i++) {
    const count = tageDerWoche[i].events.length;
    if (count > busiestCount) {
      busiestCount = count;
      busiestIndex = i;
    }
  }

  const leereTage = tageDerWoche.filter((t) => t.events.length === 0).length;

  const wochentagName = WOCHENTAGE[busiestIndex] ?? "";
  const busiestDate = fmtDate(tageDerWoche[busiestIndex].date);

  const saetze: string[] = [];
  saetze.push(`Diese Woche hast du insgesamt ${termine(total)}.`);

  if (busiestCount > 0) {
    saetze.push(
      `Der arbeitsreichste Tag ist ${wochentagName}, ${busiestDate} mit ${termine(busiestCount)}.`
    );
  }

  if (leereTage > 0) {
    saetze.push(`An ${tage(leereTage)} hast du nichts geplant.`);
  } else {
    saetze.push("An jedem Tag ist mindestens ein Termin geplant.");
  }

  return saetze.join(" ");
}
