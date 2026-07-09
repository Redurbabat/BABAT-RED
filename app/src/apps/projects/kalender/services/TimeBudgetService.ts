import type { KalenderEvent, Kategorie } from "../../../../database/schema";

/** Zeitbudget je Kategorie (Minuten), abgeleitet aus Termin-Zeiten. */
export interface KategorieZeitbudget {
  catId: string;
  name: string;
  color: string;
  minuten: number;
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

/** Dauer eines Termins in Minuten (nur Start/Ende am selben Tag berücksichtigt). */
function eventDauerMinuten(ev: KalenderEvent): number {
  if (!ev.time) return 0;
  const start = parseMinuten(ev.time);
  if (start === null) return 0;
  const ende = parseMinuten(ev.endTime);
  if (ende === null) return 60;
  const diff = ende - start;
  return diff > 0 ? diff : 60;
}

/**
 * Summiert die Termin-Zeit je Kategorie über eine bereits nach Datumsbereich
 * gefilterte, aufgeklappte Liste von Terminvorkommen.
 */
export function computeTimeBudget(
  events: KalenderEvent[],
  kategorien: Pick<Kategorie, "id" | "name" | "color">[]
): KategorieZeitbudget[] {
  const summen = new Map<string, number>();
  for (const ev of events) {
    if (!ev.catId) continue;
    const dauer = eventDauerMinuten(ev);
    if (dauer <= 0) continue;
    summen.set(ev.catId, (summen.get(ev.catId) ?? 0) + dauer);
  }

  const ergebnis: KategorieZeitbudget[] = [];
  for (const kat of kategorien) {
    const minuten = summen.get(kat.id) ?? 0;
    if (minuten <= 0) continue;
    ergebnis.push({ catId: kat.id, name: kat.name, color: kat.color, minuten });
  }

  ergebnis.sort((a, b) => b.minuten - a.minuten);
  return ergebnis;
}

/** Formatiert Minuten als "Xh Ymin" bzw. "Xh"/"Ymin". */
export function formatMinuten(min: number): string {
  const gesamt = Math.max(0, Math.round(min));
  const stunden = Math.floor(gesamt / 60);
  const rest = gesamt % 60;
  if (stunden <= 0) return `${rest}min`;
  if (rest <= 0) return `${stunden}h`;
  return `${stunden}h ${rest}min`;
}
