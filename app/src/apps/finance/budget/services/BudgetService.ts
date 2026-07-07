import type { DB, FinanzEintrag } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 💰 RED Budget — Umschlag-Budgets, Abo-Tracker, Bilanz-Verlauf.
 * Rein abgeleitet aus db.finanzen.eintraege; Budgets liegen additiv in
 * redOs.budgets (selbstheilend). Kein KI-Export (redOs → tabu).
 * ============================================================ */

function ymOf(datum: string): string { return (datum || "").slice(0, 7); }
export function aktuellesYm(heute = new Date()): string {
  return `${heute.getFullYear()}-${String(heute.getMonth() + 1).padStart(2, "0")}`;
}

export function leseBudgets(db: DB): Record<string, number> {
  return leseRedOs(db).budgets ?? {};
}
export function budgets(db: DB): Record<string, number> {
  const r = ros(db);
  if (!r.budgets) r.budgets = {};
  return r.budgets;
}
export function setzeBudget(kat: string, betrag: number) {
  return (db: DB) => {
    const b = budgets(db);
    if (betrag > 0) b[kat] = betrag; else delete b[kat];
  };
}

export interface BudgetZeile { kat: string; budget: number; ausgegeben: number; prozent: number }

/** Ausgaben je Kategorie im Monat + Budget-Vergleich. */
export function budgetUebersicht(db: DB, ym = aktuellesYm()): BudgetZeile[] {
  const eintraege: FinanzEintrag[] = db.finanzen?.eintraege || [];
  const ausProKat = new Map<string, number>();
  for (const e of eintraege) {
    if (e.typ !== "aus" || ymOf(e.date) !== ym) continue;
    ausProKat.set(e.kat || "Sonstiges", (ausProKat.get(e.kat || "Sonstiges") || 0) + e.betrag);
  }
  const b = leseBudgets(db);
  const kats = new Set<string>([...Object.keys(b), ...ausProKat.keys()]);
  return [...kats].map((kat) => {
    const budget = b[kat] || 0;
    const ausgegeben = Math.round(ausProKat.get(kat) || 0);
    return { kat, budget, ausgegeben, prozent: budget > 0 ? Math.round((ausgegeben / budget) * 100) : 0 };
  }).sort((a, b2) => b2.ausgegeben - a.ausgegeben);
}

export interface Abo { bezeichnung: string; betrag: number; monate: number }

/** Wiederkehrende Ausgaben erkennen: gleiche Notiz/Kat + ähnlicher Betrag in
 * mehreren Monaten. Konservativ (≥ 2 Monate). */
export function erkenneAbos(db: DB): Abo[] {
  const eintraege: FinanzEintrag[] = (db.finanzen?.eintraege || []).filter((e) => e.typ === "aus");
  const gruppen = new Map<string, { betrag: number; monate: Set<string> }>();
  for (const e of eintraege) {
    const label = (e.note?.trim() || e.kat || "Ausgabe").toLowerCase();
    const key = `${label}~${Math.round(e.betrag)}`;
    const g = gruppen.get(key) ?? { betrag: Math.round(e.betrag), monate: new Set() };
    g.monate.add(ymOf(e.date));
    gruppen.set(key, g);
  }
  const out: Abo[] = [];
  for (const [key, g] of gruppen) {
    if (g.monate.size >= 2) out.push({ bezeichnung: key.split("~")[0], betrag: g.betrag, monate: g.monate.size });
  }
  return out.sort((a, b) => b.betrag - a.betrag);
}

export function aboMonatssumme(abos: Abo[]): number {
  return Math.round(abos.reduce((s, a) => s + a.betrag, 0));
}

export interface BilanzMonat { ym: string; ein: number; aus: number; bilanz: number }

/** Ein/Aus/Bilanz der letzten N Monate. */
export function bilanzVerlauf(db: DB, monate = 6, heute = new Date()): BilanzMonat[] {
  const eintraege: FinanzEintrag[] = db.finanzen?.eintraege || [];
  const out: BilanzMonat[] = [];
  for (let i = monate - 1; i >= 0; i--) {
    const d = new Date(heute.getFullYear(), heute.getMonth() - i, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    let ein = 0, aus = 0;
    for (const e of eintraege) {
      if (ymOf(e.date) !== ym) continue;
      if (e.typ === "ein") ein += e.betrag; else aus += e.betrag;
    }
    out.push({ ym, ein: Math.round(ein), aus: Math.round(aus), bilanz: Math.round(ein - aus) });
  }
  return out;
}
