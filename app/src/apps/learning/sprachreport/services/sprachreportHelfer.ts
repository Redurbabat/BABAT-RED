import type { LexisSprache, LexisWort } from "../../../../database/schema";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 📊 RED Sprachreport — abgeleitete Report-Kennzahlen.
 * REIN aus vorhandenen LEXIS-Daten (kein neuer Speicher, kein Schema).
 * Bewusst SPRACH-SPEZIFISCH (eine LexisSprache) + mit LOKALER Tages-
 * grenze (utils/date.iso) — anders als das modulübergreifende
 * lernMomentum (Lernlabor, alle Lernquellen kombiniert) und die
 * 28-Tage-Statistik (lexisstats). Keine bestehende Aggregation
 * wird dupliziert; hier nur der leichte Wochen-Report-Ausschnitt.
 * ============================================================ */

const TAG = 86400000;
/** Mo..So (Index = (getDay()+6)%7 — gleiche Konvention wie LernTrendService). */
const KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"] as const;

export type BerichtRichtung = "hoch" | "runter" | "gleich";

export interface WochenTag {
  /** ISO-Datum (LOKAL, YYYY-MM-DD). */
  datum: string;
  /** Wochentag-Kürzel Mo..So. */
  kurz: string;
  /** Bewertungen an diesem Tag (aus lernVerlauf). */
  anzahl: number;
  /** Ist dieser Tag „heute"? */
  istHeute: boolean;
}

export interface WochenBericht {
  /** 7 Tage, ältester → heute (für eine Mini-Sparkline). */
  tage: WochenTag[];
  /** Summe der letzten 7 Tage (Tag 0..6). */
  dieseWoche: number;
  /** Summe der 7 Tage davor (Tag 7..13). */
  vorwoche: number;
  /** dieseWoche − vorwoche. */
  differenz: number;
  /** Trendrichtung ggü. der Vorwoche. */
  richtung: BerichtRichtung;
  /** Wie viele der letzten 7 Tage aktiv waren (anzahl > 0). */
  aktiveTage: number;
  /** Stärkster Tag der Woche (>0); bei Gleichstand der frühere, sonst null. */
  besterTag: WochenTag | null;
  /** Höchste Tages-Anzahl der Woche (0 = keine Aktivität) — Balken-Skalierung. */
  maxTag: number;
}

/** Wochen-Report der aktiven Sprache: 7-Tage-Verlauf + Vergleich zur Vorwoche.
 * `heute` ist injizierbar (Tests). Rein abgeleitet aus `sprache.lernVerlauf`. */
export function wochenBericht(sprache: LexisSprache | undefined, heute = new Date()): WochenBericht {
  const verlauf = sprache?.lernVerlauf ?? {};
  const tage: WochenTag[] = [];
  let dieseWoche = 0;
  let aktiveTage = 0;
  let maxTag = 0;
  let besterTag: WochenTag | null = null;
  for (let i = 6; i >= 0; i--) {
    const d = new Date(heute.getTime() - i * TAG);
    const datum = iso(d);
    const anzahl = verlauf[datum] ?? 0;
    const tag: WochenTag = { datum, kurz: KURZ[(d.getDay() + 6) % 7], anzahl, istHeute: i === 0 };
    tage.push(tag);
    dieseWoche += anzahl;
    if (anzahl > 0) aktiveTage += 1;
    if (anzahl > maxTag) { maxTag = anzahl; besterTag = tag; }
  }
  let vorwoche = 0;
  for (let i = 7; i <= 13; i++) vorwoche += verlauf[iso(new Date(heute.getTime() - i * TAG))] ?? 0;
  const differenz = dieseWoche - vorwoche;
  const richtung: BerichtRichtung = differenz > 0 ? "hoch" : differenz < 0 ? "runter" : "gleich";
  return { tage, dieseWoche, vorwoche, differenz, richtung, aktiveTage, besterTag, maxTag };
}

export interface NaechsteWiederholung {
  /** ISO-Datum der nächsten anstehenden Wiederholung (nur ZUKUNFT, nach heute). */
  datum: string;
  /** Wie viele Wörter an genau diesem Tag fällig werden. */
  anzahl: number;
  /** Tage bis dahin (≥ 1). */
  inTagen: number;
}

/** Nächste ZUKÜNFTIGE SM-2-Fälligkeit über alle Wörter (heute/überfällig = jetzt
 * fällig, zählt hier nicht als „nächste"). Ergänzt das bereits gezeigte „fällig
 * heute" um einen Ausblick. Gibt null, wenn nichts in der Zukunft ansteht. */
export function naechsteWiederholung(woerter: LexisWort[], heute = new Date()): NaechsteWiederholung | null {
  const heuteS = iso(heute);
  let min: string | null = null;
  for (const w of woerter) {
    const f = w.srsFaellig;
    if (!f || f <= heuteS) continue; // nie geübt oder heute/überfällig
    if (min === null || f < min) min = f;
  }
  if (min === null) return null;
  let anzahl = 0;
  for (const w of woerter) if (w.srsFaellig === min) anzahl += 1;
  const inTagen = Math.round(
    (new Date(min + "T12:00:00").getTime() - new Date(heuteS + "T12:00:00").getTime()) / TAG,
  );
  return { datum: min, anzahl, inTagen };
}
