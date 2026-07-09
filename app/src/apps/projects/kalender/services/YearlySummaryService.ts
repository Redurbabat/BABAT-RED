import type { KalenderEvent } from "../../../../database/schema";

const MONATE = [
  "Januar", "Februar", "März", "April", "Mai", "Juni",
  "Juli", "August", "September", "Oktober", "November", "Dezember",
];

const WOCHEN_PRO_JAHR = 52.1785;

function termine(n: number): string {
  return n === 1 ? "1 Termin" : `${n} Termine`;
}

/**
 * Baut eine deterministische, template-basierte deutsche Zusammenfassung eines
 * Kalenderjahres aus einer bereits expandierten flachen Liste von Termin-
 * Vorkommen (KalenderEvent-Occurrences) — keine KI.
 */
export function buildYearlySummary(events: KalenderEvent[], year: number): string {
  const total = events.length;

  if (total === 0) {
    return `${year} waren keine Termine geplant.`;
  }

  const proMonat = new Array(12).fill(0);
  for (const e of events) {
    const monatsIndex = Number(e.date.slice(5, 7)) - 1;
    if (monatsIndex >= 0 && monatsIndex < 12) {
      proMonat[monatsIndex]++;
    }
  }

  let busiestIndex = 0;
  let busiestCount = -1;
  for (let i = 0; i < proMonat.length; i++) {
    if (proMonat[i] > busiestCount) {
      busiestCount = proMonat[i];
      busiestIndex = i;
    }
  }

  const proWoche = (total / WOCHEN_PRO_JAHR).toFixed(1);
  const monatsName = MONATE[busiestIndex] ?? "";

  const saetze: string[] = [];
  saetze.push(`${year} hattest du insgesamt ${termine(total)} — im Schnitt ${proWoche} pro Woche.`);

  if (busiestCount > 0) {
    saetze.push(
      `Der arbeitsreichste Monat war der ${monatsName} mit ${termine(busiestCount)}.`
    );
  }

  return saetze.join(" ");
}
