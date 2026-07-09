import type { KalenderEvent } from "../../../../database/schema";
import { allePersonenEines } from "./PersonExtractionService";

/** Zeitbudget je Person (Minuten), abgeleitet aus @Erwähnungen in Terminen. */
export interface PersonZeitbudget {
  person: string;
  farbe: string;
  minuten: number;
}

const PALETTE = ["#a855f7", "#ec4899", "#f97316", "#22c55e", "#3b82f6", "#eab308"];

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
 * Summiert die Termin-Zeit je erwähnter Person. Wird eine Person in einem
 * Termin erwähnt, erhält sie die VOLLE Dauer dieses Termins gutgeschrieben
 * (keine Aufteilung unter mehreren Personen) — "Zeit mit dieser Person".
 */
export function computeTimeBudgetByPerson(events: KalenderEvent[]): PersonZeitbudget[] {
  const summen = new Map<string, number>();
  for (const ev of events) {
    if (!ev.time) continue;
    const personen = allePersonenEines(ev);
    if (personen.length === 0) continue;
    const dauer = eventDauerMinuten(ev);
    if (dauer <= 0) continue;
    for (const person of personen) {
      summen.set(person, (summen.get(person) ?? 0) + dauer);
    }
  }

  const ergebnis = [...summen.entries()]
    .map(([person, minuten]) => ({ person, minuten }))
    .filter((e) => e.minuten > 0)
    .sort((a, b) => b.minuten - a.minuten);

  return ergebnis.map((e, i) => ({
    person: e.person,
    farbe: PALETTE[i % PALETTE.length],
    minuten: e.minuten,
  }));
}
