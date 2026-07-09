import type { KalenderEvent } from "../../../../database/schema";

/**
 * RED Kalender — Rekord "Längster Termin".
 *
 * Bekannte Vereinfachung: Es werden NUR Termine mit gültigem `time`+`endTime`
 * (Format "HH:MM", endTime > time) betrachtet — also eintägige Termine mit
 * sinnvollen Uhrzeiten. Mehrtägige Termine (unterschiedliches `date`/`endDate`)
 * ohne aussagekräftige Uhrzeit-Differenz sind für diesen einfachen
 * Dauer-Vergleich bewusst außerhalb des Umfangs.
 */
export interface LaengstesEventRekord {
  event: KalenderEvent;
  dauerMin: number;
}

function parseZeitMin(zeit: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(zeit ?? "");
  if (!match) return null;
  const stunden = Number(match[1]);
  const minuten = Number(match[2]);
  if (
    Number.isNaN(stunden) ||
    Number.isNaN(minuten) ||
    stunden < 0 ||
    stunden > 23 ||
    minuten < 0 ||
    minuten > 59
  ) {
    return null;
  }
  return stunden * 60 + minuten;
}

/**
 * Findet den Termin mit der längsten Dauer (in Minuten) innerhalb der
 * übergebenen Event-Liste (z. B. alle Termine eines Jahres).
 * Gibt `null` zurück, wenn kein Termin in Frage kommt.
 * Bei Gleichstand gewinnt der Termin mit dem früheren Datum.
 */
export function findeLaengstesEvent(
  events: KalenderEvent[],
): LaengstesEventRekord | null {
  let bester: LaengstesEventRekord | null = null;

  for (const event of events) {
    const startMin = parseZeitMin(event.time);
    const endeMin = parseZeitMin(event.endTime);
    if (startMin === null || endeMin === null) continue;
    if (endeMin <= startMin) continue;

    const dauerMin = endeMin - startMin;

    if (
      !bester ||
      dauerMin > bester.dauerMin ||
      (dauerMin === bester.dauerMin && event.date < bester.event.date)
    ) {
      bester = { event, dauerMin };
    }
  }

  return bester;
}
