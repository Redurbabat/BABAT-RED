import type { KalenderEvent, Kategorie } from "../../../../database/schema";

/** Kategorie mit der (aktuell) längsten durchschnittlichen Termin-Dauer. */
export interface KategorieDauerSchnitt {
  catId: string;
  name: string;
  durchschnittMin: number;
}

function parseMinuten(hhmm: string): number | null {
  if (!hhmm) return null;
  const teile = hhmm.split(":");
  if (teile.length !== 2) return null;
  const h = Number(teile[0]);
  const m = Number(teile[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

/**
 * Dauer eines Termins in Minuten — nur wenn `time` UND `endTime` gültig
 * (HH:MM) und die Differenz am selben Tag positiv ist. Sonst `null`
 * (Termin fließt nicht in den Durchschnitt ein).
 */
function eventDauerMinuten(ev: KalenderEvent): number | null {
  const start = parseMinuten(ev.time);
  const ende = parseMinuten(ev.endTime);
  if (start === null || ende === null) return null;
  const diff = ende - start;
  return diff > 0 ? diff : null;
}

/**
 * Findet die Kategorie mit der höchsten durchschnittlichen Termin-Dauer.
 * Berücksichtigt nur Termine mit auswertbarer (gleichentägiger) Start-/
 * Endzeit. Liefert `null`, wenn keine Termine dafür in Frage kommen.
 */
export function findeKategorieMitLaengsterDauer(
  events: KalenderEvent[],
  kategorien: Kategorie[]
): KategorieDauerSchnitt | null {
  const summeMin = new Map<string, number>();
  const anzahl = new Map<string, number>();

  for (const ev of events) {
    if (!ev.catId) continue;
    const dauer = eventDauerMinuten(ev);
    if (dauer === null) continue;
    summeMin.set(ev.catId, (summeMin.get(ev.catId) ?? 0) + dauer);
    anzahl.set(ev.catId, (anzahl.get(ev.catId) ?? 0) + 1);
  }

  let bester: KategorieDauerSchnitt | null = null;
  for (const [catId, summe] of summeMin.entries()) {
    const anz = anzahl.get(catId) ?? 0;
    if (anz <= 0) continue;
    const durchschnitt = summe / anz;
    if (bester === null || durchschnitt > bester.durchschnittMin) {
      const kat = kategorien.find((k) => k.id === catId);
      bester = {
        catId,
        name: kat?.name ?? catId,
        durchschnittMin: Math.round(durchschnitt),
      };
    }
  }

  return bester;
}
