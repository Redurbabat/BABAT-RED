import type { KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { jahresDatum, naechsterMonat } from "./KalenderService";
import { lokalesKalenderDatum, serienAusnahmen } from "./KalenderEventDetails";

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/**
 * Berechnet die nächsten Vorkommen eines Kalender-Ereignisses anhand seines
 * Wiederholungs-Musters — konsistent mit der Stepping-Logik von `expandEvents`
 * in KalenderService.ts (daily=+1 Tag, weekly=+7 Tage, monthly=setMonth+1,
 * yearly=Jahres-Ersetzung im Datumsstring), aber ohne `from`/`to`-Fenster.
 * Gibt bis zu `count` ISO-Datumsstrings zurück, beginnend mit `event.date`.
 */
export function previewNextOccurrences(
  event: Pick<KalenderEvent, "date" | "recur" | "recurUntil"> & Pick<Partial<KalenderEvent>, "ausnahmen">,
  count = 5
): string[] {
  const r = event.recur || "none";
  count = Math.floor(count);
  if (!lokalesKalenderDatum(event.date) || !Number.isFinite(count) || count <= 0) return [];
  if (r === "none") return [event.date];

  const out: string[] = [];
  const untilTime = event.recurUntil ? lokalesKalenderDatum(event.recurUntil)?.getTime() ?? null : null;
  const ausnahmen = new Set(serienAusnahmen(event.ausnahmen));

  if (r === "yearly") {
    const y0 = +event.date.slice(0, 4);
    let g = 0;
    for (let i = 0; out.length < count && g < 2000; i++, g++) {
      const ds = jahresDatum(event.date, y0 + i);
      if (untilTime !== null && lokalesKalenderDatum(ds)!.getTime() > untilTime) break;
      if (!ausnahmen.has(ds)) out.push(ds);
    }
    return out;
  }

  let cur = lokalesKalenderDatum(event.date)!;
  const ankerTag = cur.getDate(); // TQ-W5: Monats-Anker (verhindert 31.→3. Drift)
  let g = 0;
  while (out.length < count && g < 2000) {
    if (untilTime !== null && cur.getTime() > untilTime) break;
    if (!ausnahmen.has(iso(cur))) out.push(iso(cur));
    if (r === "daily") cur = addDays(cur, 1);
    else if (r === "weekly") cur = addDays(cur, 7);
    else if (r === "monthly") cur = naechsterMonat(cur, ankerTag);
    else break;
    g++;
  }
  return out;
}
