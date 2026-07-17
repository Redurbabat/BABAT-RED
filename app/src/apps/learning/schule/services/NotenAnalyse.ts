/* ============================================================
 * 📊 Noten-Analyse — reine, deterministische Rollups über Fächer & Noten.
 * Baut auf `fachSchnitt`/`fachTrend` aus SchuleService auf (Regel 6: kein
 * Duplikat der Grundmathematik). Alles ohne Speicher/Seiteneffekt → testbar.
 * Schweizer Notensystem: 1 (schlecht) … 6 (sehr gut), 4 = genügend.
 * ============================================================ */
import type { Fach, NoteEintrag } from "../../../../database/schema";
import { fachSchnitt, fachTrend } from "./SchuleService";

/** Zeugnisnote: auf die nächste halbe Note runden (Schweizer Zeugnis). */
export function rundeHalb(note: number): number {
  return Math.round(note * 2) / 2;
}

/** Semesternote: auf ein Zehntel runden. */
export function rundeZehntel(note: number): number {
  return Math.round(note * 10) / 10;
}

/** Median einer Zahlenreihe (0 bei leerer Liste). */
export function median(werte: number[]): number {
  if (!werte.length) return 0;
  const s = [...werte].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Fächer, die mindestens eine nicht-dispensierte Note haben. */
export function benoteteFaecher(faecher: Fach[]): Fach[] {
  return faecher.filter((f) => f.noten.some((n) => !n.dispensiert));
}

/** Gesamtschnitt = ungewichteter Mittelwert der Fach-Schnitte (jedes Fach zählt
 * einmal, wie auf einem Zeugnis). 0, wenn kein Fach Noten hat. */
export function gesamtSchnitt(faecher: Fach[]): number {
  const mit = benoteteFaecher(faecher);
  if (!mit.length) return 0;
  return mit.reduce((s, f) => s + fachSchnitt(f), 0) / mit.length;
}

/** Histogramm aller Noten in Eimer 1…6 (nach abgerundeter Ganznote, 6 inklusiv). */
export function notenVerteilung(faecher: Fach[]): Record<number, number> {
  const v: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
  for (const f of faecher) {
    for (const n of f.noten) {
      if (n.dispensiert) continue;
      const b = Math.min(6, Math.max(1, Math.floor(n.wert)));
      v[b]++;
    }
  }
  return v;
}

/** Bestes und schwächstes Fach nach Schnitt (nur benotete Fächer). */
export function besteUndSchwaechste(faecher: Fach[]): { beste: Fach | null; schwaechste: Fach | null } {
  const mit = benoteteFaecher(faecher);
  if (!mit.length) return { beste: null, schwaechste: null };
  let beste = mit[0];
  let schwaechste = mit[0];
  for (const f of mit) {
    const s = fachSchnitt(f);
    if (s > fachSchnitt(beste)) beste = f;
    if (s < fachSchnitt(schwaechste)) schwaechste = f;
  }
  return { beste, schwaechste };
}

/** Rollup: gewichteter Schnitt je Noten-Art (Prüfung/Test/…). Leeres/fehlendes
 * `typ` fällt unter „Sonstiges". */
export function notenProTyp(f: { noten: NoteEintrag[] }): { typ: string; schnitt: number; anzahl: number }[] {
  const gruppen = new Map<string, NoteEintrag[]>();
  for (const n of f.noten) {
    if (n.dispensiert) continue;
    const key = n.typ || "Sonstiges";
    (gruppen.get(key) ?? gruppen.set(key, []).get(key)!).push(n);
  }
  return [...gruppen.entries()].map(([typ, ns]) => ({
    typ,
    schnitt: fachSchnitt({ noten: ns }),
    anzahl: ns.length,
  }));
}

/** Noten nach Monat gruppiert (YYYY-MM), chronologisch — für eine Verlaufskurve. */
export function notenProMonat(f: { noten: NoteEintrag[] }): { monat: string; schnitt: number; anzahl: number }[] {
  const gruppen = new Map<string, NoteEintrag[]>();
  for (const n of f.noten) {
    if (n.dispensiert || !n.datum) continue;
    const key = n.datum.slice(0, 7);
    (gruppen.get(key) ?? gruppen.set(key, []).get(key)!).push(n);
  }
  return [...gruppen.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([monat, ns]) => ({ monat, schnitt: fachSchnitt({ noten: ns }), anzahl: ns.length }));
}

/** Aggregierter Noten-Verlauf über ALLE Fächer nach Monat (YYYY-MM), chronologisch.
 * Gewichteter Monatsschnitt über alle nicht-dispensierten Noten. */
export function gesamtNotenProMonat(faecher: Fach[]): { monat: string; schnitt: number; anzahl: number }[] {
  const alle: NoteEintrag[] = faecher.flatMap((f) => f.noten);
  return notenProMonat({ noten: alle });
}

/** Was-wäre-wenn: Fach-Schnitt, falls eine weitere Note (wert × gewichtung) dazukäme. */
export function szenario(f: { noten: NoteEintrag[] }, wert: number, gewichtung: number): number {
  let sw = 0;
  let w = 0;
  for (const n of f.noten) {
    if (n.dispensiert) continue;
    sw += n.wert * n.gewichtung;
    w += n.gewichtung;
  }
  sw += wert * gewichtung;
  w += gewichtung;
  return w ? sw / w : 0;
}

/** Prognose der nächsten Note aus dem Trend (letzte Note + Trend-Delta, geklemmt 1…6).
 * Ohne verwertbaren Trend → aktueller Schnitt. */
export function prognoseNaechste(f: Fach): number {
  const t = fachTrend(f);
  if (!t) return rundeZehntel(fachSchnitt(f));
  const letzte = t.werte[t.werte.length - 1];
  return rundeZehntel(Math.min(6, Math.max(1, letzte + t.delta)));
}

/** Risiko-Fächer: benotete Fächer mit Schnitt unter der Grenze (Standard 4 = ungenügend). */
export function risikoFaecher(faecher: Fach[], grenze = 4): Fach[] {
  return benoteteFaecher(faecher).filter((f) => fachSchnitt(f) < grenze);
}

/** Anzahl ungenügender (nicht-dispensierter) Einzelnoten eines Fachs. */
export function ungenuegendAnzahl(f: { noten: NoteEintrag[] }, grenze = 4): number {
  return f.noten.filter((n) => !n.dispensiert && n.wert < grenze).length;
}

/** Bestanden-Quote in Prozent: Anteil benoteter Fächer mit Schnitt ≥ Grenze (0…100). */
export function bestandenQuote(faecher: Fach[], grenze = 4): number {
  const mit = benoteteFaecher(faecher);
  if (!mit.length) return 0;
  const ok = mit.filter((f) => fachSchnitt(f) >= grenze).length;
  return Math.round((ok / mit.length) * 100);
}

/** Noten-Spanne eines Fachs (min/max der nicht-dispensierten Noten). */
export function notenSpanne(f: { noten: NoteEintrag[] }): { min: number; max: number } | null {
  const w = f.noten.filter((n) => !n.dispensiert).map((n) => n.wert);
  if (!w.length) return null;
  return { min: Math.min(...w), max: Math.max(...w) };
}
