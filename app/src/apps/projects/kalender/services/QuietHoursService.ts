import type { KalenderEvent } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

export interface RuhigePhase {
  von: string;
  bis: string;
  laengeTage: number;
}

function naechsterTag(tag: string): string {
  const [y, m, d] = tag.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + 1);
  return iso(dt);
}

export function findeRuhigePhasen(
  events: KalenderEvent[],
  from: string,
  to: string,
  minLaengeTage = 4
): RuhigePhase[] {
  const belegteTage = new Set<string>();
  for (const ev of events) {
    if (ev.date) belegteTage.add(ev.date);
  }

  const phasen: RuhigePhase[] = [];
  let phaseStart: string | null = null;
  let phaseEnde: string | null = null;
  let phaseLaenge = 0;

  const schliessePhase = () => {
    if (phaseStart !== null && phaseEnde !== null && phaseLaenge >= minLaengeTage) {
      phasen.push({ von: phaseStart, bis: phaseEnde, laengeTage: phaseLaenge });
    }
    phaseStart = null;
    phaseEnde = null;
    phaseLaenge = 0;
  };

  let tag = from;
  while (true) {
    const istBelegt = belegteTage.has(tag);
    if (!istBelegt) {
      if (phaseStart === null) phaseStart = tag;
      phaseEnde = tag;
      phaseLaenge++;
    } else {
      schliessePhase();
    }

    if (tag === to) break;
    tag = naechsterTag(tag);
  }

  schliessePhase();

  phasen.sort((a, b) => a.von.localeCompare(b.von));
  return phasen;
}
