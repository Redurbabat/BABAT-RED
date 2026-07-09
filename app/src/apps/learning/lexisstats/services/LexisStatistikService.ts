import type { DB, LexisWort } from "../../../../database/schema";
import { leseLexis } from "../../lexis/services/LexisService";

/* ============================================================
 * 📊 RED Lexis-Statistik (Blueprint LEX-006) — Tages-/Wochen-/
 * Monats-Statistik der aktiven Sprache. REIN lesend, ohne KI,
 * alles aus vorhandenem LexisState abgeleitet (kein neuer Speicher).
 * ============================================================ */

export interface LexisStatistik {
  sprache: string;
  gesamt: number;
  eigene: number;
  favoriten: number;
  faelligHeute: number;
  gefestigt: number;        // srsWdh >= 3
  inArbeit: number;         // 1..2 Wiederholungen
  neu: number;              // noch nie trainiert
  streak: number;
  xp: number;
  /** Aktivität der letzten 28 Tage (alt → neu), Werte = Bewertungen/Tag. */
  verlauf: { datum: string; anzahl: number }[];
  heute: number;
  woche: number;            // Summe letzte 7 Tage
  monat: number;            // Summe letzte 28 Tage
  rekordTag: { datum: string; anzahl: number } | null;
  /** Themen-Verteilung (Top 8) nach Wortanzahl. */
  themen: { thema: string; anzahl: number; gefestigt: number }[];
  /** Zuletzt falsch bewertete Wörter (max 8). */
  schwierige: LexisWort[];
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

export function baueLexisStatistik(db: DB, heute = new Date()): LexisStatistik {
  const lx = leseLexis(db);
  const sp = lx.sprachen[lx.aktiv];
  const woerter = sp?.woerter ?? [];
  const heuteS = iso(heute);

  let eigene = 0, favoriten = 0, faelligHeute = 0, gefestigt = 0, inArbeit = 0, neu = 0;
  const themenMap = new Map<string, { anzahl: number; gefestigt: number }>();
  for (const w of woerter) {
    if (w.quelle === "eigen") eigene += 1;
    if (w.favorit) favoriten += 1;
    const wdh = w.srsWdh ?? 0;
    if (wdh >= 3) gefestigt += 1;
    else if (wdh >= 1) inArbeit += 1;
    else neu += 1;
    if (w.srsFaellig && w.srsFaellig <= heuteS) faelligHeute += 1;
    const t = themenMap.get(w.thema || "Sonstiges") ?? { anzahl: 0, gefestigt: 0 };
    t.anzahl += 1;
    if (wdh >= 3) t.gefestigt += 1;
    themenMap.set(w.thema || "Sonstiges", t);
  }

  const verlaufRoh = sp?.lernVerlauf ?? {};
  const verlauf: { datum: string; anzahl: number }[] = [];
  for (let i = 27; i >= 0; i--) {
    const d = new Date(heute);
    d.setDate(d.getDate() - i);
    const ds = iso(d);
    verlauf.push({ datum: ds, anzahl: verlaufRoh[ds] ?? 0 });
  }
  const summe = (n: number) => verlauf.slice(-n).reduce((a, v) => a + v.anzahl, 0);
  const rekord = verlauf.reduce<{ datum: string; anzahl: number } | null>(
    (best, v) => (v.anzahl > (best?.anzahl ?? 0) ? v : best), null,
  );

  const fehlerIds = new Set((sp?.fehler ?? []).slice(-12).map((f) => f.wortId));
  const schwierige = woerter.filter((w) => fehlerIds.has(w.id)).slice(0, 8);

  return {
    sprache: lx.aktiv,
    gesamt: woerter.length,
    eigene, favoriten, faelligHeute, gefestigt, inArbeit, neu,
    streak: sp?.streak ?? 0,
    xp: sp?.xp ?? 0,
    verlauf,
    heute: verlauf[verlauf.length - 1]?.anzahl ?? 0,
    woche: summe(7),
    monat: summe(28),
    rekordTag: rekord,
    themen: [...themenMap.entries()]
      .map(([thema, v]) => ({ thema, ...v }))
      .sort((a, b) => b.anzahl - a.anzahl)
      .slice(0, 8),
    schwierige,
  };
}
