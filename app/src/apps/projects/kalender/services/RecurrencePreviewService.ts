import type { KalenderEvent } from "../../../../database/schema";
import { iso, parseIso } from "../../../../utils/date";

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
  event: Pick<KalenderEvent, "date" | "recur" | "recurUntil">,
  count = 5
): string[] {
  const r = event.recur || "none";
  if (r === "none") return [event.date];

  const out: string[] = [];
  const untilTime = event.recurUntil ? parseIso(event.recurUntil).getTime() : null;

  if (r === "yearly") {
    const y0 = +event.date.slice(0, 4);
    let g = 0;
    for (let i = 0; out.length < count && g < 2000; i++, g++) {
      const ds = event.date.replace(/^\d{4}/, String(y0 + i));
      if (untilTime !== null && parseIso(ds).getTime() > untilTime) break;
      out.push(ds);
    }
    return out;
  }

  let cur = parseIso(event.date);
  let g = 0;
  while (out.length < count && g < 2000) {
    if (untilTime !== null && cur.getTime() > untilTime) break;
    out.push(iso(cur));
    if (r === "daily") cur = addDays(cur, 1);
    else if (r === "weekly") cur = addDays(cur, 7);
    else if (r === "monthly") cur.setMonth(cur.getMonth() + 1);
    else break;
    g++;
  }
  return out;
}
