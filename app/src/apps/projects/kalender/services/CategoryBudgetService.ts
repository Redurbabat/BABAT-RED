import type { KalenderEvent } from "../../../../database/schema";

/** Status eines Kategorie-Zeitbudgets für die aktuelle Woche. */
export interface BudgetStatus {
  catId: string;
  verbrauchtMin: number;
  budgetMin: number;
  ueberschritten: boolean;
  /** Anteil in Prozent (0-100+, kann bei Überschreitung über 100 liegen). */
  anteil: number;
}

/** Parst "HH:MM" zu Minuten seit Mitternacht, oder null bei ungültigem Format. */
function parseMinuten(hhmm: string): number | null {
  if (!hhmm) return null;
  const teile = hhmm.split(":");
  if (teile.length !== 2) return null;
  const h = Number(teile[0]);
  const m = Number(teile[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return null;
  return h * 60 + m;
}

/** Dauer eines Termins in Minuten aus time/endTime; 0 wenn nicht parsbar oder negativ. */
function eventDauerMinuten(ev: KalenderEvent): number {
  const start = parseMinuten(ev.time);
  if (start === null) return 0;
  const ende = parseMinuten(ev.endTime);
  if (ende === null) return 0;
  const diff = ende - start;
  return diff > 0 ? diff : 0;
}

/** Montag 00:00 der ISO-Woche, die `dateIso` enthält (als "YYYY-MM-DD"). */
function wochenStartIso(dateIso: string): string {
  const d = new Date(`${dateIso}T00:00:00`);
  const wochentag = (d.getDay() + 6) % 7; // Montag=0 … Sonntag=6
  d.setDate(d.getDate() - wochentag);
  return d.toISOString().slice(0, 10);
}

/** Prüft ob `dateIso` in derselben Montag-Sonntag-Woche wie `heute` liegt. */
function inSelberWoche(dateIso: string, heute: string): boolean {
  if (!dateIso) return false;
  const d = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return false;
  return wochenStartIso(dateIso) === wochenStartIso(heute);
}

/**
 * Berechnet je Kategorie mit gesetztem Budget (> 0 Minuten) den Verbrauch der
 * aktuellen Woche (Montag-Sonntag, bezogen auf `heute`) und ob das Budget
 * überschritten ist. Rein deterministisch, kein Date.now() im Kern.
 */
export function berechneBudgetStatus(
  events: KalenderEvent[],
  budgets: Record<string, number>,
  heute: string
): BudgetStatus[] {
  const verbrauch = new Map<string, number>();
  for (const ev of events) {
    if (!ev.catId) continue;
    if (!(ev.catId in budgets)) continue;
    if (!inSelberWoche(ev.date, heute)) continue;
    const dauer = eventDauerMinuten(ev);
    if (dauer <= 0) continue;
    verbrauch.set(ev.catId, (verbrauch.get(ev.catId) ?? 0) + dauer);
  }

  const ergebnis: BudgetStatus[] = [];
  for (const [catId, budgetMin] of Object.entries(budgets)) {
    if (!(budgetMin > 0)) continue;
    const verbrauchtMin = verbrauch.get(catId) ?? 0;
    const anteil = Math.round((verbrauchtMin / budgetMin) * 100);
    ergebnis.push({
      catId,
      verbrauchtMin,
      budgetMin,
      ueberschritten: verbrauchtMin > budgetMin,
      anteil,
    });
  }
  return ergebnis;
}
