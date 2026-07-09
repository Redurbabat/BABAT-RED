import type { KalenderEvent } from "../../../../database/schema";

const MONATSNAMEN = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

function termine(n: number): string {
  return n === 1 ? "1 Termin" : `${n} Termine`;
}

/**
 * Baut eine deterministische, template-basierte deutsche Zusammenfassung eines
 * Kalendermonats aus einer bereits expandierten flachen Liste von Termin-
 * Vorkommen (Wiederholungen aufgelöst) — keine KI.
 *
 * @param events bereits expandierte Termin-Vorkommen im Monat
 * @param year Jahr, z. B. 2026
 * @param month Monat 0-indexiert (0 = Januar)
 * @param kategorien bekannte Kategorien (id/name) zur Namensauflösung
 */
export function buildMonthlySummary(
  events: KalenderEvent[],
  year: number,
  month: number,
  kategorien: { id: string; name: string }[]
): string {
  const monatsname = MONATSNAMEN[month] ?? "";
  const total = events.length;

  if (total === 0) {
    return `Im ${monatsname} ${year} waren keine Termine geplant.`;
  }

  // Arbeitsreichster Tag (nach Datum-String gruppiert).
  const proTag = new Map<string, number>();
  for (const e of events) {
    proTag.set(e.date, (proTag.get(e.date) ?? 0) + 1);
  }

  let busiestDate = "";
  let busiestCount = -1;
  for (const [datum, count] of proTag) {
    if (count > busiestCount || (count === busiestCount && datum < busiestDate)) {
      busiestCount = count;
      busiestDate = datum;
    }
  }

  // Top-Kategorie nach Anzahl Terminen (nur Termine mit gültiger catId).
  const proKategorie = new Map<string, number>();
  for (const e of events) {
    if (!e.catId) continue;
    proKategorie.set(e.catId, (proKategorie.get(e.catId) ?? 0) + 1);
  }

  let topCatId = "";
  let topCatCount = 0;
  for (const [catId, count] of proKategorie) {
    if (count > topCatCount) {
      topCatCount = count;
      topCatId = catId;
    }
  }

  const topKategorie = kategorien.find((k) => k.id === topCatId);

  const saetze: string[] = [];
  saetze.push(`Im ${monatsname} ${year} hattest du insgesamt ${termine(total)}.`);

  if (busiestCount > 0 && busiestDate) {
    saetze.push(`Der arbeitsreichste Tag war der ${busiestDate} mit ${termine(busiestCount)}.`);
  }

  if (topKategorie && topCatCount > 0) {
    saetze.push(`${topKategorie.name} war deine aktivste Kategorie mit ${termine(topCatCount)}.`);
  }

  return saetze.join(" ");
}
