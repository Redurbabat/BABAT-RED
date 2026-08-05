/* 🎯 RED LEXIS — Themen-Empfehlung & Wort-Schwierigkeit.
 *
 * Rein ableitende Helfer (KEIN neuer Speicher, kein Schema): sie beantworten
 * die Frage „Welches Thema übe ich als Nächstes?" und „Wie schwer sitzt ein
 * Wort?" allein aus den vorhandenen SM-2-Feldern der Wörter.
 *
 * Bewusst KEINE Dopplung: lexisStats() aggregiert Themen nach Größe, lexisCoach()
 * empfiehlt ein Tagesziel — hier geht es um die THEMEN-Priorität und einen
 * per-Wort-Schwierigkeitswert, die es bisher nicht gibt.
 *
 * Konventionen bewusst gleich wie in LexisService:
 *   gelernt    = srsWdh !== undefined
 *   gemeistert = (srsWdh ?? 0) >= 2   (wie „aktiv" in lexisStats)
 *   fällig     = !srsFaellig || srsFaellig <= heute (wie faelligeWoerter)
 */

import type { LexisWort } from "../../../../database/schema";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Fälligkeits-Kriterium (spiegelt faelligeWoerter aus LexisService). */
function istFaellig(w: LexisWort, heute: string): boolean {
  return !w.srsFaellig || w.srsFaellig <= heute;
}

/** 🔥 Schwierigkeits-Score eines Wortes: 0 (sitzt locker) … 100 (Härtefall).
 *
 * Nie geübte Wörter sind nicht „schwer", nur unbekannt → neutral 50
 * (manuell als Drill markiert → 70). Für geübte Wörter zählt der SM-2-
 * Easiness-Faktor am stärksten, dann die Zahl der Wiederholungen, plus ein
 * Aufschlag, wenn das Wort gerade überfällig ist. Ein Drill-Flag zieht den
 * Wert auf mindestens 75. Deterministisch & rein. */
export function wortSchwierigkeit(w: LexisWort, heute: string): number {
  if (w.srsWdh === undefined) return w.drill ? 70 : 50;
  const ef = w.srsEf ?? 2.5;
  // EF 1.3 (sehr schwer) … 2.6 (sehr leicht) → 1 … 0
  const efTeil = clamp01((2.6 - ef) / (2.6 - 1.3));
  // 0 Wdh → 1, ab 5 Wdh → 0
  const wdhTeil = clamp01((5 - w.srsWdh) / 5);
  let score = efTeil * 55 + wdhTeil * 35;
  if (istFaellig(w, heute)) score += 10;
  if (w.drill) score = Math.max(score, 75);
  return Math.round(clamp01(score / 100) * 100);
}

export type ThemenAnalyse = {
  thema: string;
  anzahl: number;
  neu: number;        // nie geübt (srsWdh === undefined)
  gelernt: number;    // mind. 1× geübt
  gemeistert: number; // srsWdh >= 2
  /** Fällige WIEDERHOLUNGEN: geübte Wörter, die heute anstehen. Neue Wörter
   *  zählen bewusst separat unter `neu`, nicht hier. */
  faellig: number;
  quote: number;      // gemeistert / anzahl in %
  schwierigkeit: number; // Ø Schwierigkeit der GEÜBTEN Wörter (0 falls keine)
};

/** Themen-Landkarte: je Thema Größe, Fortschritt, Fälligkeit und mittlere
 * Schwierigkeit der bereits geübten Wörter. Sortiert nach Größe (desc),
 * dann Thema (asc) — deterministisch. Rein. */
export function analysiereThemen(woerter: LexisWort[], heute: string): ThemenAnalyse[] {
  const map = new Map<string, { anzahl: number; neu: number; gemeistert: number; faellig: number; schwerSumme: number; geuebt: number }>();
  for (const w of woerter) {
    const t = map.get(w.thema) ?? { anzahl: 0, neu: 0, gemeistert: 0, faellig: 0, schwerSumme: 0, geuebt: 0 };
    t.anzahl++;
    if (w.srsWdh === undefined) t.neu++;
    else {
      t.geuebt++;
      t.schwerSumme += wortSchwierigkeit(w, heute);
    }
    if ((w.srsWdh ?? 0) >= 2) t.gemeistert++;
    // Nur geübte Wörter zählen als fällige Wiederholung (neue → `neu`).
    if (w.srsWdh !== undefined && istFaellig(w, heute)) t.faellig++;
    map.set(w.thema, t);
  }
  return [...map.entries()]
    .map(([thema, t]) => ({
      thema,
      anzahl: t.anzahl,
      neu: t.neu,
      gelernt: t.anzahl - t.neu,
      gemeistert: t.gemeistert,
      faellig: t.faellig,
      quote: t.anzahl ? Math.round((t.gemeistert / t.anzahl) * 100) : 0,
      schwierigkeit: t.geuebt ? Math.round(t.schwerSumme / t.geuebt) : 0,
    }))
    .sort((a, b) => b.anzahl - a.anzahl || a.thema.localeCompare(b.thema));
}

/** Handlungsbedarf eines Themas als ganzzahliger Score:
 * fällige Wiederholungen wiegen am schwersten, dann neue Wörter, dann der
 * Rest bis zur Meisterung. 0 = nichts zu tun (alles gemeistert, nichts fällig). */
export function themenScore(a: ThemenAnalyse): number {
  return a.faellig * 10 + a.neu * 2 + (a.anzahl - a.gemeistert);
}

export type ThemenEmpfehlung = {
  thema: string;
  faellig: number;
  neu: number;
  quote: number;
  grund: string;
};

/** Empfiehlt EIN Thema zum Weiterlernen — das mit dem höchsten Handlungsbedarf.
 * Null, wenn nichts ansteht (alles gemeistert & nichts fällig). Rein. */
export function empfiehlThema(analysen: ThemenAnalyse[]): ThemenEmpfehlung | null {
  const kandidaten = analysen
    .map((a) => ({ a, score: themenScore(a) }))
    .filter((x) => x.score > 0)
    .sort((x, y) =>
      y.score - x.score
      || y.a.faellig - x.a.faellig
      || y.a.anzahl - x.a.anzahl
      || x.a.thema.localeCompare(y.a.thema));
  const beste = kandidaten[0]?.a;
  if (!beste) return null;
  const grund = beste.faellig > 0
    ? `${beste.faellig} Wiederholung${beste.faellig === 1 ? "" : "en"} fällig — hier festigst du am meisten.`
    : beste.neu > 0
      ? `${beste.neu} neue Wörter warten — ein guter Startpunkt.`
      : `Erst ${beste.quote} % gemeistert — dranbleiben festigt den Wortschatz.`;
  return { thema: beste.thema, faellig: beste.faellig, neu: beste.neu, quote: beste.quote, grund };
}
