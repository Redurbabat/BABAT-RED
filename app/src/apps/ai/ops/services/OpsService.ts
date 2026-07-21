import type { DB, OpsState, OpsEintrag, BudgetTier } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import { uid } from "../../../../database/store";

export type { OpsState, OpsEintrag, BudgetTier };

/* ============================================================
 * ⚙️ RED Ops — „ops/costs + telemetry" aus dem RED-Max-Report, local-first.
 * Jeder LLM-Aufruf (über den EINEN Choke-Point kiChat) hinterlässt einen Trace
 * mit geschätzten Tokens + Kosten. Kein Server, keine echte Provider-Rechnung —
 * provider-neutrale Schätzung nach der Report-Fable-Formel. „Kein Agent ohne Trace."
 * Liegt unter redOs → automatisch Datenpaket-tabu (Keys/Traces verlassen nie das Gerät).
 * ============================================================ */

/** Report-Budget-Tiers (Monatsbudget in USD). Die drei Beträge sind KEINE RED-Rechnung,
 * sondern 1:1 aus dem Kostenmodell des Nutzer-Reports „RED Max Research Report"
 * übernommen (docs/reports/; Übersetzung in docs/architecture/RED_MAX_ARCHITECTURE.md). */
export const BUDGET_TIERS: Record<BudgetTier, { label: string; monat: number }> = {
  hobby: { label: "Hobby", monat: 91 },
  startup: { label: "Startup", monat: 281 },
  production: { label: "Production", monat: 960 },
};

/** Max. Einträge im Ops-Log — ältere fliegen raus (localStorage-Budget). */
const CAP = 100;

/** Grobe, provider-neutrale Token-Schätzung (~4 Zeichen/Token). */
export function schaetzeTokens(text: string): number {
  return Math.max(0, Math.ceil((text || "").length / 4));
}

export function kostenFuer(tokensIn: number, tokensOut: number, preisIn: number, preisOut: number): number {
  return (tokensIn / 1_000_000) * preisIn + (tokensOut / 1_000_000) * preisOut;
}

/** Self-heal (Muster autoState): legt redOs.ops an, ohne Objekt-Identität zu verlieren. */
export function opsState(db: DB): OpsState {
  const r = ros(db);
  if (!r.ops) r.ops = { preisIn: 10, preisOut: 50, tier: "hobby", log: [] };
  const o = r.ops;
  if (typeof o.preisIn !== "number") o.preisIn = 10;
  if (typeof o.preisOut !== "number") o.preisOut = 50;
  if (!o.tier) o.tier = "hobby";
  if (!Array.isArray(o.log)) o.log = [];
  return o;
}

export function leseOps(db: DB): OpsState {
  return leseRedOs(db).ops ?? { preisIn: 10, preisOut: 50, tier: "hobby", log: [] };
}

/** Mutator: protokolliert einen KI-Aufruf (aus kiChat). */
export function protokolliereKiAufruf(e: Omit<OpsEintrag, "id" | "kosten">) {
  return (db: DB) => {
    const o = opsState(db);
    const kosten = kostenFuer(e.tokensIn, e.tokensOut, o.preisIn, o.preisOut);
    o.log = [{ ...e, id: uid(), kosten }, ...o.log].slice(0, CAP);
  };
}

export function setzeTier(tier: BudgetTier) {
  return (db: DB) => { opsState(db).tier = tier; };
}

export function setzePreise(preisIn: number, preisOut: number) {
  return (db: DB) => { const o = opsState(db); o.preisIn = preisIn; o.preisOut = preisOut; };
}

/* ===== Auswertungen (rein ableitend) ===== */
const iso = (d: Date) => d.toISOString().slice(0, 10);

export interface OpsAuswertung {
  gesamt: number;
  heuteKosten: number;
  monatKosten: number;
  /** Rollierende letzte 30 Tage — der Kalendermonat allein täuscht am Monatsanfang
   * („am 1. sieht alles nach 0 aus"), das Rolling-Fenster zeigt die echte Rate. */
  tage30Kosten: number;
  monatTokens: number;
  proProvider: { name: string; kosten: number; anzahl: number }[];
  proAgent: { name: string; kosten: number; anzahl: number }[];
  fehler: number;
  /** Fehlgeschlagene Aufrufe nach Art (netzwerk/auth/ratelimit/…) — macht das Log
   * diagnostisch. Nur Einträge mit gesetzter fehlerArt; ältere Logs ohne Feld → „?". */
  fehlerNachArt: { art: string; anzahl: number }[];
}

/** ⚠️ Budget-Warnstufe (Backlog #417): rollierende 30-Tage-Rate gegen das
 * Monatsbudget des Tiers. Rein pure — für Banner + Progress-Farbe + Test. */
export type BudgetStufe = "ok" | "warnung" | "ueber";
export function budgetStatus(tage30Kosten: number, tierMonat: number): { prozent: number; stufe: BudgetStufe } {
  const prozent = tierMonat > 0 ? (tage30Kosten / tierMonat) * 100 : 0;
  const stufe: BudgetStufe = prozent >= 100 ? "ueber" : prozent >= 80 ? "warnung" : "ok";
  return { prozent, stufe };
}

/** 📈 Kosten je Tag (letzte `tage` Tage) für den Verlaufs-Chart — pure über
 * das Log (Cap 100 Einträge: weiter zurückliegende Tage können unvollständig
 * sein, das Panel sagt es ehrlich dazu). */
export function kostenProTag(log: OpsEintrag[], tage = 14, heute: Date = new Date()): { tag: string; kosten: number }[] {
  const summen = new Map<string, number>();
  for (const e of log) {
    const tag = (e.zeit || "").slice(0, 10);
    if (tag) summen.set(tag, (summen.get(tag) ?? 0) + e.kosten);
  }
  const out: { tag: string; kosten: number }[] = [];
  for (let i = tage - 1; i >= 0; i--) {
    const d = new Date(heute);
    d.setDate(d.getDate() - i);
    const tag = d.toISOString().slice(0, 10);
    out.push({ tag, kosten: summen.get(tag) ?? 0 });
  }
  return out;
}

export function werteOpsAus(db: DB, heute: Date = new Date()): OpsAuswertung {
  const o = leseOps(db);
  const heuteStr = iso(heute);
  const monatStr = heuteStr.slice(0, 7);
  const vor30 = iso(new Date(heute.getTime() - 30 * 24 * 60 * 60 * 1000));
  let heuteKosten = 0, monatKosten = 0, tage30Kosten = 0, monatTokens = 0, fehler = 0;
  const prov = new Map<string, { kosten: number; anzahl: number }>();
  const ag = new Map<string, { kosten: number; anzahl: number }>();
  const fehlerArt = new Map<string, number>();
  for (const e of o.log) {
    const tag = (e.zeit || "").slice(0, 10);
    if (tag === heuteStr) heuteKosten += e.kosten;
    if (tag.slice(0, 7) === monatStr) { monatKosten += e.kosten; monatTokens += e.tokensIn + e.tokensOut; }
    if (tag >= vor30) tage30Kosten += e.kosten;
    if (!e.ok) { fehler += 1; const art = e.fehlerArt || "?"; fehlerArt.set(art, (fehlerArt.get(art) ?? 0) + 1); }
    const p = prov.get(e.provider) || { kosten: 0, anzahl: 0 }; p.kosten += e.kosten; p.anzahl += 1; prov.set(e.provider, p);
    const aName = e.agent || "—"; const a = ag.get(aName) || { kosten: 0, anzahl: 0 }; a.kosten += e.kosten; a.anzahl += 1; ag.set(aName, a);
  }
  return {
    gesamt: o.log.length, heuteKosten, monatKosten, tage30Kosten, monatTokens, fehler,
    proProvider: [...prov.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.kosten - a.kosten),
    proAgent: [...ag.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.kosten - a.kosten),
    fehlerNachArt: [...fehlerArt.entries()].map(([art, anzahl]) => ({ art, anzahl })).sort((a, b) => b.anzahl - a.anzahl),
  };
}
