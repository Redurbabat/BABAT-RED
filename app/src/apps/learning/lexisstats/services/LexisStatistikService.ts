import type { DB, LexisWort } from "../../../../database/schema";
import { leseLexis } from "../../lexis/services/LexisService";
import { iso } from "../../../../utils/date";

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
  /** 500er #94: FSRS-fällig (Parallel-Scheduler) — Vergleich zu SM-2 sichtbar. */
  fsrsFaelligHeute: number;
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
  /** LX-053: 364-Tage-Heatmap (52 Wochen, alt → neu). */
  jahr: { datum: string; anzahl: number }[];
  /** LX-052: Karteikasten-Boxen [neu, 1×, 2×, 3×, 4×+]. */
  kaesten: [number, number, number, number, number];
  /** LX-042: Streak aus dem Verlauf MIT 1 Joker pro 7 Tage. */
  streakJoker: { tage: number; jokerBenutzt: number };
  /** LX-043: Meilensteine über geübte Wörter. */
  meilensteine: { wert: number; erreicht: boolean }[];
  /** LX-072: Wo häufen sich die Fehler? (Thema/Wortart, Top 3). */
  fehlerMuster: { label: string; anzahl: number }[];
}

/* ⚠️ Welle L3: früher stand hier ein eigenes UTC-iso (toISOString) — die
 * verglichenen Keys (lernVerlauf, srsFaellig/fsrsFaellig) werden aber überall
 * mit dem LOKALEN iso() geschrieben → Heute/Streak/Fälligkeit rutschten im
 * Drift-Fenster um einen Tag. Jetzt dieselbe Quelle wie die Schreiber. */

export function baueLexisStatistik(db: DB, heute = new Date()): LexisStatistik {
  const lx = leseLexis(db);
  const sp = lx.sprachen[lx.aktiv];
  const woerter = sp?.woerter ?? [];
  const heuteS = iso(heute);

  let eigene = 0, favoriten = 0, faelligHeute = 0, fsrsFaelligHeute = 0, gefestigt = 0, inArbeit = 0, neu = 0;
  const themenMap = new Map<string, { anzahl: number; gefestigt: number }>();
  for (const w of woerter) {
    if (w.quelle === "eigen") eigene += 1;
    if (w.favorit) favoriten += 1;
    const wdh = w.srsWdh ?? 0;
    if (wdh >= 3) gefestigt += 1;
    else if (wdh >= 1) inArbeit += 1;
    else neu += 1;
    if (w.srsFaellig && w.srsFaellig <= heuteS) faelligHeute += 1;
    if (w.fsrsFaellig && w.fsrsFaellig <= heuteS) fsrsFaelligHeute += 1;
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

  // LX-053: 364 Tage (52 volle Wochen) für die Jahres-Heatmap
  const jahr: { datum: string; anzahl: number }[] = [];
  for (let i = 363; i >= 0; i--) {
    const d = new Date(heute);
    d.setDate(d.getDate() - i);
    const ds = iso(d);
    jahr.push({ datum: ds, anzahl: verlaufRoh[ds] ?? 0 });
  }

  // LX-052: Karteikasten-Verteilung nach Wiederholungen
  const kaesten: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  for (const w of woerter) kaesten[Math.min(4, w.srsWdh ?? 0)] += 1;

  // LX-042: Streak mit Joker — rückwärts durch den Verlauf, 1 Fehltag
  // pro 7-Tage-Fenster wird verziehen (heute zählt nicht als Bruch).
  let tage = 0, jokerBenutzt = 0, letzterJoker = -99;
  for (let i = 0; i < 999; i++) {
    const d = new Date(heute);
    d.setDate(d.getDate() - i);
    const aktivTag = (verlaufRoh[iso(d)] ?? 0) > 0;
    if (aktivTag) { tage += 1; continue; }
    if (i === 0) continue; // heute noch nicht gelernt ≠ Bruch
    if (i - letzterJoker > 7) { letzterJoker = i; jokerBenutzt += 1; continue; }
    break;
  }

  const geuebt = woerter.filter((w) => (w.srsWdh ?? 0) >= 1).length;
  const meilensteine = [50, 100, 250, 500, 1000].map((wert) => ({ wert, erreicht: geuebt >= wert }));

  // LX-072: Fehler nach Thema + Wortart clustern (nur echte Häufungen ≥ 2)
  const musterMap = new Map<string, number>();
  const wById = new Map(woerter.map((w) => [w.id, w]));
  for (const f of sp?.fehler ?? []) {
    const w = wById.get(f.wortId);
    if (!w) continue;
    for (const label of [`Thema „${w.thema || "Sonstiges"}“`, `Wortart ${w.art}`]) {
      musterMap.set(label, (musterMap.get(label) ?? 0) + 1);
    }
  }
  const fehlerMuster = [...musterMap.entries()]
    .filter(([, n]) => n >= 2)
    .map(([label, anzahl]) => ({ label, anzahl }))
    .sort((a, b) => b.anzahl - a.anzahl)
    .slice(0, 3);

  return {
    sprache: lx.aktiv,
    gesamt: woerter.length,
    eigene, favoriten, faelligHeute, fsrsFaelligHeute, gefestigt, inArbeit, neu,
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
    jahr,
    kaesten,
    streakJoker: { tage, jokerBenutzt },
    meilensteine,
    fehlerMuster,
  };
}
