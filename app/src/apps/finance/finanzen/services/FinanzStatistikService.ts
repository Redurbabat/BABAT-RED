import type { FinanzEintrag } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 📊 RED Finanz-Statistik — Heatmap & Jahresvergleich, rein
 * abgeleitet aus db.finanzen.eintraege (kein Speicher).
 * ============================================================ */

export interface HeatmapZelle {
  date: string;   // ISO
  betrag: number; // Ausgaben-Summe des Tages
}

/** Ausgaben-Heatmap der letzten `wochen` ISO-Wochen: 7 Zeilen (Mo–So) ×
 * `wochen` Spalten, GitHub-Stil. Zellen chronologisch je Woche. */
export function ausgabenHeatmap(eintraege: FinanzEintrag[], wochen = 12, heute = new Date()): HeatmapZelle[][] {
  const proTag = new Map<string, number>();
  for (const e of eintraege) {
    if (e.typ !== "aus" || !e.date || e.quelle === "umbuchung") continue;
    proTag.set(e.date, (proTag.get(e.date) || 0) + e.betrag);
  }
  // Ende = Sonntag der aktuellen Woche
  const ende = new Date(heute);
  const wt = (ende.getDay() + 6) % 7; // 0 = Montag
  ende.setDate(ende.getDate() + (6 - wt));
  // 7 Zeilen (Mo..So), jede mit `wochen` Zellen
  const zeilen: HeatmapZelle[][] = Array.from({ length: 7 }, () => []);
  for (let w = wochen - 1; w >= 0; w--) {
    for (let t = 0; t < 7; t++) {
      const d = new Date(ende);
      d.setDate(d.getDate() - w * 7 - (6 - t));
      const ds = iso(d);
      zeilen[t].push({ date: ds, betrag: Math.round(proTag.get(ds) || 0) });
    }
  }
  return zeilen;
}

export interface JahresvergleichMonat {
  monat: number; // 1..12
  aktuell: number;  // Ausgaben im Monat, aktuelles Jahr
  vorjahr: number;  // Ausgaben im Monat, Vorjahr
}

/** Ausgaben je Kalendermonat, aktuelles Jahr vs. Vorjahr. */
export function jahresvergleich(eintraege: FinanzEintrag[], jahr = new Date().getFullYear()): JahresvergleichMonat[] {
  const summen = new Map<string, number>(); // "YYYY-MM" → Ausgaben
  for (const e of eintraege) {
    if (e.typ !== "aus" || !e.date || e.quelle === "umbuchung") continue;
    const ym = e.date.slice(0, 7);
    summen.set(ym, (summen.get(ym) || 0) + e.betrag);
  }
  const out: JahresvergleichMonat[] = [];
  for (let m = 1; m <= 12; m++) {
    const mm = String(m).padStart(2, "0");
    out.push({
      monat: m,
      aktuell: Math.round(summen.get(`${jahr}-${mm}`) || 0),
      vorjahr: Math.round(summen.get(`${jahr - 1}-${mm}`) || 0),
    });
  }
  return out;
}

export interface JahresEinAusMonat {
  monat: number; // 1..12
  ein: number;
  aus: number;
}

/** Einnahmen vs. Ausgaben je Kalendermonat eines Jahres (500er #267) —
 * Umbuchungen ausgenommen (weder Einnahme noch Ausgabe). */
export function jahresEinAus(eintraege: FinanzEintrag[], jahr = new Date().getFullYear()): JahresEinAusMonat[] {
  const ein = new Map<number, number>();
  const aus = new Map<number, number>();
  for (const e of eintraege) {
    if (!e.date?.startsWith(String(jahr)) || e.quelle === "umbuchung") continue;
    const m = parseInt(e.date.slice(5, 7), 10);
    if (!m) continue;
    if (e.typ === "ein") ein.set(m, (ein.get(m) || 0) + e.betrag);
    else aus.set(m, (aus.get(m) || 0) + e.betrag);
  }
  const out: JahresEinAusMonat[] = [];
  for (let m = 1; m <= 12; m++) {
    out.push({ monat: m, ein: Math.round(ein.get(m) || 0), aus: Math.round(aus.get(m) || 0) });
  }
  return out;
}

/** Jahre, für die Buchungen existieren (absteigend) — für den Jahr-Wähler. */
export function verfuegbareJahre(eintraege: FinanzEintrag[]): number[] {
  const jahre = new Set<number>();
  for (const e of eintraege) {
    const j = parseInt((e.date || "").slice(0, 4), 10);
    if (j) jahre.add(j);
  }
  return [...jahre].sort((a, b) => b - a);
}
