import { iso } from "../../../../utils/date";
import { PLAN_META, ZYKLUS, EINKAUF_A, EINKAUF_B, type Zyklustag, type Mahlzeit, type EinkaufPos } from "../data/ernaehrungsplan";

/* ============================================================
 * 🍽 ErnaehrungService — reine Plan-Logik (Datum ↔ Zyklustag,
 * Tages-/Wochenplan, Wochen-Einkauf, Makro-Summen). Kein Speicher
 * außer dem kleinen Einkaufs-Häkchen-Store unten (gerätelokal).
 * ============================================================ */

/** Parst "YYYY-MM-DD" als lokale Mitternacht. */
function parse(datum: string): Date {
  const [y, m, d] = datum.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

/** Ganze Tage von a nach b (b − a), lokal. */
export function tageDiff(a: string, b: string): number {
  return Math.round((parse(b).getTime() - parse(a).getTime()) / 86_400_000);
}

/** Datum + n Tage → "YYYY-MM-DD" (lokal). */
export function plusTage(datum: string, n: number): string {
  const dt = parse(datum);
  dt.setDate(dt.getDate() + n);
  return iso(dt);
}

/** Heutiges Datum lokal. */
export function heute(): string {
  return iso(new Date());
}

/** Liegt das Datum im Plan-Zeitraum (inkl. Grenzen)? */
export function imPlan(datum: string): boolean {
  return datum >= PLAN_META.start && datum <= PLAN_META.ende;
}

/** Zyklustag 1–14 für ein Datum (fortlaufend ab Plan-Start). */
export function zyklusTag(datum: string): number {
  const diff = tageDiff(PLAN_META.start, datum);
  const n = PLAN_META.zyklusTage;
  return ((diff % n) + n) % n + 1; // robust auch vor Start
}

/** Zyklustag-Datensatz für ein Datum. */
export function tagFuer(datum: string): Zyklustag {
  return ZYKLUS[zyklusTag(datum) - 1];
}

/** Nur die echten Mahlzeiten (ohne Makro-Finisher). */
export function hauptmahlzeiten(tag: Zyklustag): Mahlzeit[] {
  return tag.mahlzeiten.filter((m) => m.position !== "Makro-Finisher");
}

/** Der Makro-Finisher des Tages (falls vorhanden). */
export function finisher(tag: Zyklustag): Mahlzeit | undefined {
  return tag.mahlzeiten.find((m) => m.position === "Makro-Finisher");
}

export interface Tageseintrag { datum: string; tag: Zyklustag; heute: boolean; }

/** Woche (7 Tage) ab einem Datum, auf den Plan-Zeitraum begrenzt. */
export function wocheAb(startDatum: string, refHeute = heute()): Tageseintrag[] {
  const out: Tageseintrag[] = [];
  for (let i = 0; i < 7; i++) {
    const dat = plusTage(startDatum, i);
    if (!imPlan(dat)) continue;
    out.push({ datum: dat, tag: tagFuer(dat), heute: dat === refHeute });
  }
  return out;
}

/** Alle verbleibenden Plan-Tage von heute bis Jahresende. */
export function alleTageBisEnde(refHeute = heute()): Tageseintrag[] {
  const start = refHeute < PLAN_META.start ? PLAN_META.start : refHeute;
  const out: Tageseintrag[] = [];
  const n = tageDiff(start, PLAN_META.ende);
  for (let i = 0; i <= n; i++) {
    const dat = plusTage(start, i);
    out.push({ datum: dat, tag: tagFuer(dat), heute: dat === refHeute });
  }
  return out;
}

/** Verbleibende Plan-Tage (Anzahl) ab heute. */
export function tageBisEnde(refHeute = heute()): number {
  const start = refHeute < PLAN_META.start ? PLAN_META.start : refHeute;
  if (start > PLAN_META.ende) return 0;
  return tageDiff(start, PLAN_META.ende) + 1;
}

/** Woche A (Zyklustage 1–7) oder B (8–14)? */
export function istWocheA(zyklustag: number): boolean {
  return zyklustag <= 7;
}

/** Passende Wochen-Einkaufsliste für ein Datum. */
export function einkaufFuer(datum: string): { woche: "A" | "B"; positionen: EinkaufPos[] } {
  const a = istWocheA(zyklusTag(datum));
  return { woche: a ? "A" : "B", positionen: a ? EINKAUF_A : EINKAUF_B };
}

/** Datum menschlich: „Mo, 24.07.". */
export function dfmt(datum: string): string {
  const dt = parse(datum);
  const wt = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][dt.getDay()];
  const dd = String(dt.getDate()).padStart(2, "0");
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  return `${wt}, ${dd}.${mm}.`;
}

// ---- Gerätelokaler Einkaufs-Häkchen-Store (was schon gekauft ist) ----
const KEY = "redOs.ernaehrungEinkauf";
type Haken = Record<string, boolean>;

export function leseHaken(): Haken {
  try {
    const roh = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return roh && typeof roh === "object" ? roh : {};
  } catch {
    return {};
  }
}
export function setzeHaken(name: string, an: boolean): Haken {
  const h = leseHaken();
  if (an) h[name] = true; else delete h[name];
  try { localStorage.setItem(KEY, JSON.stringify(h)); } catch { /* voll */ }
  return h;
}
export function zuruecksetzenHaken(): void {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}
