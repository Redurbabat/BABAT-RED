import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";

/* ============================================================
 * 🌿 RED Wohl — privates Stimmungs-/Energie-Tagebuch.
 * Bleibt privat wie das Tagebuch (unter redOs → nie an KI/Export).
 * Zusätzlich eine einfache Korrelation: Ø Stimmung an Tagen mit vs. ohne
 * abgehakte Gewohnheit. Selbstheilend (Muster ros()).
 * ============================================================ */

export interface WohlEintrag { datum: string; stimmung: number; energie: number; notiz: string }

export function leseWohl(db: DB): WohlEintrag[] {
  return leseRedOs(db).wohl?.eintraege ?? [];
}
function wohl(db: DB): { eintraege: WohlEintrag[] } {
  const r = ros(db);
  if (!r.wohl) r.wohl = { eintraege: [] };
  if (!Array.isArray(r.wohl.eintraege)) r.wohl.eintraege = [];
  return r.wohl;
}

export function eintragHeute(db: DB, heute = iso(new Date())): WohlEintrag | undefined {
  return leseWohl(db).find((e) => e.datum === heute);
}

/** Heutigen Eintrag setzen/aktualisieren (ein Eintrag pro Tag). */
export function setzeWohl(stimmung: number, energie: number, notiz: string, heute = iso(new Date())) {
  return (db: DB) => {
    const w = wohl(db);
    const rest = w.eintraege.filter((e) => e.datum !== heute);
    w.eintraege = [{ datum: heute, stimmung, energie, notiz }, ...rest].slice(0, 400);
  };
}

/** Letzte N Tage (chronologisch) für die Trend-Anzeige. */
export function verlauf(db: DB, tage = 14, heute = new Date()): WohlEintrag[] {
  const map = new Map(leseWohl(db).map((e) => [e.datum, e]));
  const out: WohlEintrag[] = [];
  for (let i = tage - 1; i >= 0; i--) {
    const d = iso(new Date(heute.getTime() - i * 86400000));
    out.push(map.get(d) ?? { datum: d, stimmung: 0, energie: 0, notiz: "" });
  }
  return out;
}

export interface WohlStat { schnittStimmung: number; schnittEnergie: number; tage: number }
export function statistik(db: DB): WohlStat {
  const e = leseWohl(db);
  if (!e.length) return { schnittStimmung: 0, schnittEnergie: 0, tage: 0 };
  const s = e.reduce((a, x) => a + x.stimmung, 0) / e.length;
  const en = e.reduce((a, x) => a + x.energie, 0) / e.length;
  return { schnittStimmung: Math.round(s * 10) / 10, schnittEnergie: Math.round(en * 10) / 10, tage: e.length };
}

/** Korrelation Gewohnheiten↔Stimmung: Ø Stimmung an Tagen mit vs. ohne
 * abgehakte Gewohnheit. Liefert null, wenn zu wenig Daten. */
export function gewohnheitKorrelation(db: DB): { mit: number; ohne: number } | null {
  const eintraege = leseWohl(db).filter((e) => e.stimmung > 0);
  if (eintraege.length < 4) return null;
  const habitTage = new Set<string>();
  for (const g of db.gewohnheiten || []) for (const d of g.checks || []) habitTage.add(d);
  const mit = eintraege.filter((e) => habitTage.has(e.datum));
  const ohne = eintraege.filter((e) => !habitTage.has(e.datum));
  if (!mit.length || !ohne.length) return null;
  const avg = (a: WohlEintrag[]) => Math.round((a.reduce((s, x) => s + x.stimmung, 0) / a.length) * 10) / 10;
  return { mit: avg(mit), ohne: avg(ohne) };
}
