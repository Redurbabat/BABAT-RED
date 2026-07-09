import type { KalenderEvent } from "../../../../database/schema";

/**
 * "An diesem Tag vor N Jahren" — findet vergangene, nicht-wiederkehrende
 * Termine, deren Monat+Tag mit dem Referenzdatum übereinstimmen.
 *
 * @param alleEvents rohe, nicht expandierte Liste aller gespeicherten Termine
 * @param dateIso Referenzdatum "YYYY-MM-DD" (z. B. heute)
 * @returns pro Jahr mit Treffern eine Gruppe, neuestes Jahr zuerst
 */
export function findEventsOnThisDay(
  alleEvents: KalenderEvent[],
  dateIso: string
): { jahr: number; events: KalenderEvent[] }[] {
  const refJahr = Number(dateIso.slice(0, 4));
  const refMonatTag = dateIso.slice(5, 10);
  if (!Number.isFinite(refJahr) || refMonatTag.length !== 5) return [];

  // Rückblick auf max. 20 Jahre begrenzt, um bei fehlerhaften Daten (z. B.
  // Jahr 1) keine unsinnig weit zurückliegenden Treffer einzubeziehen —
  // wir filtern lediglich ein bestehendes Array, keine Schleifenbegrenzung.
  const MAX_RUECKBLICK_JAHRE = 20;

  const gruppen = new Map<number, KalenderEvent[]>();

  for (const event of alleEvents) {
    if (event.recur !== "none") continue;
    if (!event.date || event.date.length < 10) continue;

    const eventJahr = Number(event.date.slice(0, 4));
    if (!Number.isFinite(eventJahr)) continue;
    if (eventJahr >= refJahr) continue;
    if (refJahr - eventJahr > MAX_RUECKBLICK_JAHRE) continue;

    if (event.date.slice(5, 10) !== refMonatTag) continue;

    const liste = gruppen.get(eventJahr);
    if (liste) {
      liste.push(event);
    } else {
      gruppen.set(eventJahr, [event]);
    }
  }

  return Array.from(gruppen.entries())
    .sort((a, b) => b[0] - a[0])
    .map(([jahr, events]) => ({ jahr, events }));
}
