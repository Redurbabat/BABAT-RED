import type { KalenderEvent } from "../../../../database/schema";

export interface TagesUebersicht {
  morgen: KalenderEvent[];
  nachmittag: KalenderEvent[];
  abend: KalenderEvent[];
  ganztags: KalenderEvent[];
}

function istAmTag(e: KalenderEvent, dateIso: string): boolean {
  const ende = e.endDate || e.date;
  return e.date <= dateIso && dateIso <= ende;
}

export function splitTagesUebersicht(
  events: KalenderEvent[],
  dateIso: string
): TagesUebersicht {
  const heutigeEvents = events.filter((e) => istAmTag(e, dateIso));

  const morgen: KalenderEvent[] = [];
  const nachmittag: KalenderEvent[] = [];
  const abend: KalenderEvent[] = [];
  const ganztags: KalenderEvent[] = [];

  for (const e of heutigeEvents) {
    if (!e.time) {
      ganztags.push(e);
      continue;
    }
    const stunde = Number(e.time.split(":")[0]);
    if (stunde < 12) {
      morgen.push(e);
    } else if (stunde < 18) {
      nachmittag.push(e);
    } else {
      abend.push(e);
    }
  }

  const nachZeit = (a: KalenderEvent, b: KalenderEvent) =>
    a.time.localeCompare(b.time);
  morgen.sort(nachZeit);
  nachmittag.sort(nachZeit);
  abend.sort(nachZeit);
  ganztags.sort((a, b) => a.title.localeCompare(b.title));

  return { morgen, nachmittag, abend, ganztags };
}
