import type { DB } from "../database/schema";
import type { TabId } from "./redOsSpaces";
import { iso } from "../utils/date";
import { calcStreak, istAktivAm } from "../apps/projects/gewohnheiten/services/GewohnheitenService";
import { computeHome } from "../apps/home/home/services/HomeService";

/* ============================================================
 * 📈 baueTrends (50-Funktionen Welle 4) — 10 Fortschritts-/Trend-Kennzahlen
 * für das Dashboard. REINE Ableitung über rollierende 7-/30-Tage-Fenster
 * (kein Wochen-Helper nötig, driftfrei über iso()). Jede Kennzahl erscheint
 * NUR, wenn genug Daten da sind. Unit-getestet.
 * ============================================================ */

export interface Trend {
  icon: string;
  titel: string;
  detail: string;
  zielTab: TabId;
  /** true = positiv/grün, false = Achtung/amber, undefined = neutral. */
  gut?: boolean;
}

function vorTagen(heute: string, n: number): string {
  const [y, m, d] = heute.split("-").map(Number);
  return iso(new Date(y, m - 1, d - n));
}

export function baueTrends(db: DB, heute = iso(new Date())): Trend[] {
  const out: Trend[] = [];
  const ab7 = vorTagen(heute, 6);   // letzte 7 Tage inkl. heute
  const ab14 = vorTagen(heute, 13);
  const ab30 = vorTagen(heute, 29);
  const imFenster = (datum: string, ab: string) => datum >= ab && datum <= heute;

  // 1) 💧 Wasser Ø/Tag (7 Tage)
  const wasser = db.gesundheit?.wasser ?? [];
  const wasser7 = wasser.filter((w) => imFenster(w.date, ab7));
  if (wasser7.length) {
    const proTag = Math.round(wasser7.reduce((s, w) => s + w.ml, 0) / 7);
    out.push({ icon: "💧", titel: `Ø ${proTag} ml Wasser/Tag`, detail: "Schnitt der letzten 7 Tage", zielTab: "gesundheit", gut: proTag >= 1500 });
  }

  // 2) 😴 Schlaf Ø (7 Tage)
  const schlaf7 = (db.gesundheit?.schlaf ?? []).filter((s) => imFenster(s.date, ab7) && s.einH > 0);
  if (schlaf7.length) {
    const avg = schlaf7.reduce((s, x) => s + x.einH, 0) / schlaf7.length;
    out.push({ icon: "😴", titel: `Ø ${avg.toFixed(1)} h Schlaf`, detail: `${schlaf7.length} Nächte erfasst (7 Tage)`, zielTab: "gesundheit", gut: avg >= 7 });
  }

  // 3) ⚖️ Gewicht-Trend (30 Tage)
  const gew = (db.gesundheit?.gewicht ?? []).filter((g) => imFenster(g.date, ab30)).sort((a, b) => a.date.localeCompare(b.date));
  if (gew.length >= 2) {
    const delta = gew[gew.length - 1].kg - gew[0].kg;
    out.push({ icon: "⚖️", titel: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)} kg in 30 Tagen`, detail: `${gew[gew.length - 1].kg} kg aktuell`, zielTab: "gesundheit" });
  }

  // 4) ✅ Gewohnheiten-Quote (7 Tage)
  const habits = db.gewohnheiten ?? [];
  if (habits.length) {
    let moeglich = 0, erledigt = 0;
    for (let i = 0; i < 7; i++) {
      const tag = vorTagen(heute, i);
      const d = new Date(`${tag}T00:00:00`);
      for (const h of habits) {
        if (istAktivAm(h, d)) { moeglich++; if ((h.checks ?? []).includes(tag)) erledigt++; }
      }
    }
    if (moeglich > 0) {
      const quote = Math.round((erledigt / moeglich) * 100);
      out.push({ icon: "✅", titel: `${quote}% Gewohnheiten erfüllt`, detail: `${erledigt}/${moeglich} in 7 Tagen`, zielTab: "gewohnheiten", gut: quote >= 70 });
    }
  }

  // 5) 🔥 Längste aktive Serie
  const streak = Math.max(0, ...habits.map((h) => calcStreak(h)));
  if (streak > 0) {
    const beste = habits.map((h) => ({ h, s: calcStreak(h) })).sort((a, b) => b.s - a.s)[0];
    out.push({ icon: "🔥", titel: `${streak} Tage längste Serie`, detail: beste?.h.name ?? "", zielTab: "gewohnheiten", gut: true });
  }

  // 6) 🎯 Ziele Ø-Fortschritt (offene)
  const offeneZiele = (db.ziele ?? []).filter((z) => !z.done);
  if (offeneZiele.length) {
    const avg = Math.round(offeneZiele.reduce((s, z) => s + (z.pct || 0), 0) / offeneZiele.length);
    out.push({ icon: "🎯", titel: `${avg}% Ø Ziel-Fortschritt`, detail: `${offeneZiele.length} offene Ziele`, zielTab: "ziele", gut: avg >= 50 });
  }

  // 7) 📈 Notenschnitt
  const avgNote = computeHome(db).avgNote;
  if (avgNote > 0) {
    out.push({ icon: "📈", titel: `Ø Note ${avgNote.toFixed(2)}`, detail: "Aktueller Schnitt aller Fächer", zielTab: "schule", gut: avgNote >= 5 });
  }

  // 8) 📚 Bücher gelesen (gesamt)
  const gelesen = (db.buecher ?? []).filter((b) => b.status === "gelesen").length;
  if (gelesen > 0) {
    out.push({ icon: "📚", titel: `${gelesen} Buch${gelesen === 1 ? "" : "er"} gelesen`, detail: "Deine Lese-Bilanz", zielTab: "buecher", gut: true });
  }

  // 9) 💰 Ausgaben 7 Tage vs. Vorwoche
  const eintraege = db.finanzen?.eintraege ?? [];
  const ausSumme = (ab: string, bis: string) => eintraege.filter((e) => e.typ === "aus" && e.date >= ab && e.date <= bis).reduce((s, e) => s + e.betrag, 0);
  const aus7 = ausSumme(ab7, heute);
  const ausVor = ausSumme(ab14, vorTagen(heute, 7));
  if (aus7 > 0 || ausVor > 0) {
    const diff = ausVor > 0 ? Math.round(((aus7 - ausVor) / ausVor) * 100) : null;
    out.push({ icon: "💰", titel: `${aus7.toFixed(0)} CHF Ausgaben (7 Tage)`,
      detail: diff === null ? "erste erfasste Woche" : `${diff >= 0 ? "+" : ""}${diff}% ggü. Vorwoche`, zielTab: "finanzen", gut: diff !== null ? diff <= 0 : undefined });
  }

  // 10) 🧾 Wochenbilanz (7 Tage: Einnahmen − Ausgaben)
  const ein7 = eintraege.filter((e) => e.typ === "ein" && imFenster(e.date, ab7)).reduce((s, e) => s + e.betrag, 0);
  if (ein7 > 0 || aus7 > 0) {
    const bilanz = ein7 - aus7;
    out.push({ icon: "🧾", titel: `${bilanz >= 0 ? "+" : ""}${bilanz.toFixed(0)} CHF Wochenbilanz`, detail: "Einnahmen − Ausgaben (7 Tage)", zielTab: "finanzen", gut: bilanz >= 0 });
  }

  return out;
}
