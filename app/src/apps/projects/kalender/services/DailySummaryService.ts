import type { KalenderEvent } from "../../../../database/schema";
import { fmtDate, weekday } from "../../../../utils/date";
import { splitTagesUebersicht } from "./MorningEveningService";

function nenner(anzahl: number, einzahl: string, mehrzahl: string): string {
  return anzahl === 1 ? einzahl : mehrzahl;
}

function teilSatz(anzahl: number, label: string): string | null {
  if (anzahl === 0) return null;
  return `${anzahl} ${label}`;
}

/**
 * Baut eine deterministische, template-basierte deutsche Tageszusammenfassung
 * aus den Terminen eines Tages. Keine KI, nur Textbausteine.
 */
export function buildDailySummary(
  events: KalenderEvent[],
  dateIso: string
): string {
  const { morgen, nachmittag, abend, ganztags } = splitTagesUebersicht(
    events,
    dateIso
  );

  const zeitTermine = [...morgen, ...nachmittag, ...abend];
  const gesamtAnzahl = zeitTermine.length + ganztags.length;
  const tag = weekday(dateIso);
  const datum = fmtDate(dateIso);

  if (gesamtAnzahl === 0) {
    return "Heute hast du keine Termine geplant.";
  }

  const saetze: string[] = [];

  const kopf = `Heute, ${tag}, ${datum}, hast du ${gesamtAnzahl} ${nenner(
    gesamtAnzahl,
    "Termin",
    "Termine"
  )}:`;

  const teile = [
    teilSatz(morgen.length, "am Morgen"),
    teilSatz(nachmittag.length, "am Nachmittag"),
    teilSatz(abend.length, "am Abend"),
    teilSatz(ganztags.length, nenner(ganztags.length, "ganztägig", "ganztägig")),
  ].filter((t): t is string => t !== null);

  if (teile.length > 0) {
    saetze.push(`${kopf} ${teile.join(", ")}.`);
  } else {
    saetze.push(kopf.replace(/:$/, "."));
  }

  if (zeitTermine.length > 0) {
    const erster = zeitTermine[0];
    const letzter = zeitTermine[zeitTermine.length - 1];

    if (zeitTermine.length === 1) {
      saetze.push(
        `Dein einziger Termin mit Uhrzeit ist '${erster.title}' um ${erster.time}.`
      );
    } else if (erster === letzter) {
      saetze.push(`Dein Termin ist '${erster.title}' um ${erster.time}.`);
    } else {
      saetze.push(
        `Dein erster Termin ist '${erster.title}' um ${erster.time}, dein letzter ist '${letzter.title}' um ${letzter.time}.`
      );
    }
  } else if (ganztags.length > 0) {
    if (ganztags.length === 1) {
      saetze.push(`Ganztägig steht '${ganztags[0].title}' an.`);
    } else {
      const titel = ganztags.map((e) => `'${e.title}'`).join(", ");
      saetze.push(`Ganztägig stehen an: ${titel}.`);
    }
  }

  return saetze.join(" ");
}
