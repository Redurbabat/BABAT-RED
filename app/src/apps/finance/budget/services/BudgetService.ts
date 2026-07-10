import type { DB, FinanzEintrag } from "../../../../database/schema";
import { ros, leseRedOs, kalenderwoche } from "../../../brain/wissen/services/WissenService";
import { kategorienAnalyse, computeTotals } from "../../finanzen/services/FinanzenService";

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

/** Ausgaben je Kategorie im Monat + Budget-Vergleich. Nutzt kategorienAnalyse aus
 * FinanzenService — EINE Quelle für "Ausgaben pro Kategorie im Monat", nicht erneut
 * selbst summieren (sonst driften Budget-/Analyse-Ansicht bei künftigen Regeländerungen
 * auseinander). */
export function budgetUebersicht(db: DB, ym = aktuellesYm()): BudgetZeile[] {
  const eintraege: FinanzEintrag[] = db.finanzen?.eintraege || [];
  const ausProKat = new Map<string, number>();
  kategorienAnalyse(eintraege, ym).forEach((k) => ausProKat.set(k.kat, k.summe));
  const b = leseBudgets(db);
  const kats = new Set<string>([...Object.keys(b), ...ausProKat.keys()]);
  return [...kats].map((kat) => {
    const budget = b[kat] || 0;
    const ausgegeben = Math.round(ausProKat.get(kat) || 0);
    return { kat, budget, ausgegeben, prozent: budget > 0 ? Math.round((ausgegeben / budget) * 100) : 0 };
  }).sort((a, b2) => b2.ausgegeben - a.ausgegeben);
}

export function aktuelleWoche(heute = new Date()): string {
  return kalenderwoche(heute);
}

/** "YYYY-MM-DD" lokal (nicht UTC!) parsen — vermeidet Zeitzonen-Verschiebung
 * bei Woche-Zuordnung nahe Tagesgrenzen. */
function lokalesDatum(iso: string): Date {
  const [y, m, t] = (iso || "").split("-").map(Number);
  return new Date(y || 1970, (m || 1) - 1, t || 1);
}

export function leseWochenBudgets(db: DB): Record<string, number> {
  return leseRedOs(db).wochenBudgets ?? {};
}
export function wochenBudgets(db: DB): Record<string, number> {
  const r = ros(db);
  if (!r.wochenBudgets) r.wochenBudgets = {};
  return r.wochenBudgets;
}
export function setzeWochenBudget(kat: string, betrag: number) {
  return (db: DB) => {
    const b = wochenBudgets(db);
    if (betrag > 0) b[kat] = betrag; else delete b[kat];
  };
}

/** Ausgaben je Kategorie in der ISO-Woche + Budget-Vergleich (Muster: budgetUebersicht). */
export function wochenUebersicht(db: DB, woche = aktuelleWoche()): BudgetZeile[] {
  const eintraege: FinanzEintrag[] = db.finanzen?.eintraege || [];
  const ausProKat = new Map<string, number>();
  for (const e of eintraege) {
    if (e.typ !== "aus" || !e.date || kalenderwoche(lokalesDatum(e.date)) !== woche) continue;
    ausProKat.set(e.kat || "Sonstiges", (ausProKat.get(e.kat || "Sonstiges") || 0) + e.betrag);
  }
  const b = leseWochenBudgets(db);
  const kats = new Set<string>([...Object.keys(b), ...ausProKat.keys()]);
  return [...kats].map((kat) => {
    const budget = b[kat] || 0;
    const ausgegeben = Math.round(ausProKat.get(kat) || 0);
    return { kat, budget, ausgegeben, prozent: budget > 0 ? Math.round((ausgegeben / budget) * 100) : 0 };
  }).sort((a, b2) => b2.ausgegeben - a.ausgegeben);
}

export interface Vorlage503020 {
  einkommen: number; // Ø-Monatseinnahmen der letzten 3 Monate
  beduerfnisse: number; // 50 %
  wuensche: number; // 30 %
  sparen: number; // 20 %
}

/** Budget-Vorlage 50/30/20 (500er #253): Richtwerte aus den Ø-Einnahmen der
 * letzten 3 Monate — rein abgeleitet, übernommen wird nur per Klick. */
export function budgetVorlage503020(db: DB, heute = new Date()): Vorlage503020 | null {
  const eintraege: FinanzEintrag[] = db.finanzen?.eintraege || [];
  let summe = 0, monateMitEinnahmen = 0;
  for (let i = 0; i < 3; i++) {
    const d = new Date(heute.getFullYear(), heute.getMonth() - i, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const { einnahmen } = computeTotals(eintraege.filter((e) => ymOf(e.date) === ym));
    if (einnahmen > 0) { summe += einnahmen; monateMitEinnahmen++; }
  }
  if (!monateMitEinnahmen) return null;
  const einkommen = Math.round(summe / monateMitEinnahmen);
  return {
    einkommen,
    beduerfnisse: Math.round(einkommen * 0.5),
    wuensche: Math.round(einkommen * 0.3),
    sparen: Math.round(einkommen * 0.2),
  };
}

/** Anzahl überzogener Monats-Budgets (≥100 %) — für den Nav-Badge (500er #266). */
export function ueberzogeneBudgets(db: DB): number {
  return budgetUebersicht(db).filter((z) => z.budget > 0 && z.prozent >= 100).length;
}

export interface Abo { bezeichnung: string; betrag: number; monate: number; letzteDatum?: string }

/** Wiederkehrende Ausgaben erkennen: gleiche Notiz/Kat + ähnlicher Betrag in
 * mehreren Monaten. Konservativ (≥ 2 Monate). `letzteDatum` (jüngste erfasste
 * Buchung der Gruppe) ist der Anker für die Kalender-Brücke — Tag-des-Monats
 * für die nächste erwartete Fälligkeit. */
export function erkenneAbos(db: DB): Abo[] {
  const eintraege: FinanzEintrag[] = (db.finanzen?.eintraege || []).filter((e) => e.typ === "aus");
  const gruppen = new Map<string, { betrag: number; monate: Set<string>; letzteDatum: string }>();
  for (const e of eintraege) {
    const label = (e.note?.trim() || e.kat || "Ausgabe").toLowerCase();
    const key = `${label}~${Math.round(e.betrag)}`;
    const g = gruppen.get(key) ?? { betrag: Math.round(e.betrag), monate: new Set(), letzteDatum: "" };
    g.monate.add(ymOf(e.date));
    if (e.date > g.letzteDatum) g.letzteDatum = e.date;
    gruppen.set(key, g);
  }
  const out: Abo[] = [];
  for (const [key, g] of gruppen) {
    if (g.monate.size >= 2) out.push({ bezeichnung: key.split("~")[0], betrag: g.betrag, monate: g.monate.size, letzteDatum: g.letzteDatum });
  }
  return out.sort((a, b) => b.betrag - a.betrag);
}

export function aboMonatssumme(abos: Abo[]): number {
  return Math.round(abos.reduce((s, a) => s + a.betrag, 0));
}

export interface BilanzMonat { ym: string; ein: number; aus: number; bilanz: number }

/** Ein/Aus/Bilanz der letzten N Monate. Summiert je Monat über computeTotals
 * (FinanzenService) — nicht erneut selbst reduce()n. */
export function bilanzVerlauf(db: DB, monate = 6, heute = new Date()): BilanzMonat[] {
  const eintraege: FinanzEintrag[] = db.finanzen?.eintraege || [];
  const out: BilanzMonat[] = [];
  for (let i = monate - 1; i >= 0; i--) {
    const d = new Date(heute.getFullYear(), heute.getMonth() - i, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const { einnahmen, ausgaben } = computeTotals(eintraege.filter((e) => ymOf(e.date) === ym));
    out.push({ ym, ein: Math.round(einnahmen), aus: Math.round(ausgaben), bilanz: Math.round(einnahmen - ausgaben) });
  }
  return out;
}
