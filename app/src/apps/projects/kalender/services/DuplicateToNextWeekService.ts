import type { KalenderEvent } from "../../../../database/schema";
import type { NeuesEvent } from "./KalenderService";

/**
 * Verschiebt ein ISO-Datum (YYYY-MM-DD) um `tage` Tage nach vorne.
 * Rechnet bewusst lokal über Date-Getter/Setter (kein toISOString/UTC),
 * damit es keine Zeitzonen-Off-by-one-Fehler gibt.
 */
function verschiebeIsoDatum(datum: string, tage: number): string {
  const [jahr, monat, tag] = datum.split("-").map((x) => parseInt(x, 10));
  const d = new Date(jahr, (monat || 1) - 1, tag || 1);
  d.setDate(d.getDate() + tage);
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

/**
 * Baut aus einem bestehenden Termin ein NeuesEvent, das genau 7 Tage später
 * (gleicher Wochentag) als EIGENSTÄNDIGE Kopie stattfindet — KEINE Wiederholungsserie.
 * `recur`/`recurUntil` werden bewusst zurückgesetzt, alle anderen Felder (Titel/Zeit/
 * Ort/Kategorie/Notiz/Farbe/…) werden 1:1 übernommen. Mehrtägige Termine behalten
 * ihre Tages-Spanne (endDate verschiebt sich um dieselbe Anzahl Tage wie date).
 */
export function verschobenesEventFuerNaechsteWoche(event: KalenderEvent): NeuesEvent {
  const VERSCHIEBUNG_TAGE = 7;

  const spanneTage =
    event.endDate && event.endDate !== event.date
      ? Math.round(
          (new Date(
            parseInt(event.endDate.split("-")[0], 10),
            parseInt(event.endDate.split("-")[1], 10) - 1,
            parseInt(event.endDate.split("-")[2], 10)
          ).getTime() -
            new Date(
              parseInt(event.date.split("-")[0], 10),
              parseInt(event.date.split("-")[1], 10) - 1,
              parseInt(event.date.split("-")[2], 10)
            ).getTime()) /
            86400000
        )
      : 0;

  const neuesDatum = verschiebeIsoDatum(event.date, VERSCHIEBUNG_TAGE);
  const neuesEndDatum =
    spanneTage > 0 ? verschiebeIsoDatum(neuesDatum, spanneTage) : neuesDatum;

  return {
    title: event.title,
    date: neuesDatum,
    endDate: neuesEndDatum,
    time: event.time,
    endTime: event.endTime,
    ort: event.ort,
    catId: event.catId,
    recur: "none",
    recurUntil: "",
    note: event.note,
    farbe: event.farbe,
    erinnerungMin: event.erinnerungMin,
    status: undefined,
    url: event.url,
  };
}
