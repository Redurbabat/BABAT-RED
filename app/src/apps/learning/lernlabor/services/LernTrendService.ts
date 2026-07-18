import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { lernAktivitaetProTag } from "../../lernen/services/LernAktivitaetService";

/* ============================================================
 * 🔬 RED Lernlabor — Trend & Rhythmus (rein abgeleitet).
 * Ergänzt Heatmap/Radar/Leitner um zwei Auswertungen:
 *   • lernMomentum      — die letzten 7 Tage vs. die 7 Tage davor.
 *   • wochentagVerteilung — an welchen Wochentagen du am meisten lernst.
 * Beide stützen sich auf die EINE vorhandene Tages-Aktivität
 * (lernAktivitaetProTag: Karten + Quiz + LEXIS) — nichts wird doppelt
 * gespeichert, es wird nur zusammengefasst.
 * ============================================================ */

const TAG = 86400000;

export type Richtung = "hoch" | "runter" | "gleich";

/* ---- 1) Lern-Momentum: 7 vs. 7 Tage ---- */
export interface LernMomentum {
  letzte7: number;     // Aktivitäts-Summe der letzten 7 Tage (heute rückwärts)
  davor7: number;      // Summe der 7 Tage davor (Tag 7..13)
  differenz: number;   // letzte7 − davor7
  prozent: number;     // Veränderung ggü. davor7 in % (kann negativ sein)
  richtung: Richtung;
  aktiveTage7: number; // Tage mit Aktivität in den letzten 7
}

function fensterSumme(map: Record<string, number>, vonTag: number, bisTag: number, heute: Date): { summe: number; aktive: number } {
  let summe = 0;
  let aktive = 0;
  for (let i = vonTag; i <= bisTag; i++) {
    const w = map[iso(new Date(heute.getTime() - i * TAG))] ?? 0;
    summe += w;
    if (w > 0) aktive++;
  }
  return { summe, aktive };
}

/** Vergleicht die letzten 7 Tage mit den 7 Tagen davor. `heute` ist injizierbar (Tests). */
export function lernMomentum(db: DB, heute = new Date()): LernMomentum {
  const map = lernAktivitaetProTag(db);
  const a = fensterSumme(map, 0, 6, heute);
  const b = fensterSumme(map, 7, 13, heute);
  const differenz = a.summe - b.summe;
  const prozent = b.summe === 0 ? (a.summe > 0 ? 100 : 0) : Math.round((differenz / b.summe) * 100);
  const richtung: Richtung = differenz > 0 ? "hoch" : differenz < 0 ? "runter" : "gleich";
  return { letzte7: a.summe, davor7: b.summe, differenz, prozent, richtung, aktiveTage7: a.aktive };
}

/* ---- 2) Wochentag-Verteilung (Rhythmus) ---- */
export interface WochentagWert {
  tag: number;     // 0 = Montag … 6 = Sonntag
  kurz: string;    // "Mo" … "So"
  name: string;    // "Montag" … "Sonntag"
  wert: number;    // aufsummierte Aktivität im Fenster
  prozent: number; // 0..100, relativ zum stärksten Wochentag
}

const KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const NAMEN = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

/** Aktivität der letzten `tage` Tage nach Wochentag (Mo..So) gebündelt. */
export function wochentagVerteilung(db: DB, tage = 84, heute = new Date()): WochentagWert[] {
  const map = lernAktivitaetProTag(db);
  const summe = [0, 0, 0, 0, 0, 0, 0];
  for (let i = 0; i < tage; i++) {
    const d = new Date(heute.getTime() - i * TAG);
    const idx = (d.getDay() + 6) % 7; // JS: 0=So..6=Sa → Mo=0..So=6
    summe[idx] += map[iso(d)] ?? 0;
  }
  const max = Math.max(1, ...summe);
  return summe.map((wert, tag) => ({
    tag,
    kurz: KURZ[tag],
    name: NAMEN[tag],
    wert,
    prozent: Math.round((wert / max) * 100),
  }));
}

/** Stärkster Wochentag (höchste Aktivität) oder null, wenn alles leer ist.
 * Bei Gleichstand gewinnt der frühere Wochentag (Mo vor Di …). */
export function besterWochentag(verteilung: WochentagWert[]): WochentagWert | null {
  let best: WochentagWert | null = null;
  for (const w of verteilung) if (w.wert > 0 && (!best || w.wert > best.wert)) best = w;
  return best;
}
