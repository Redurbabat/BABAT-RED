/* 📝 Lese-Analyse — rein ableitende Struktur-Kennzahlen eines Textes und
 * ein Wochen-Lese-Streak. Bewusst OHNE eigene Lesezeit-Formel: die grobe
 * Lesezeit liefert der geteilte Helfer `leseZeit()` aus dem Brain-Modul
 * (EINE Quelle der Wahrheit, Regel 6). Kein neuer Speicher/Schema. */

import { leseWoche } from "./LeseStatService";

/** Wort-Token wie im Reader (Buchstaben inkl. Bindestrich/Apostroph = ein Wort). */
const WORT_RE = /\p{L}[\p{L}\p{M}'’-]*/gu;

export interface TextStatistik {
  /** Anzahl Wörter (Bindestrich/Apostroph-Wörter zählen als eins). */
  woerter: number;
  /** Anzahl Sätze (Endzeichen . ! ? …); bei Text ohne Endzeichen aber mit Wörtern = 1. */
  saetze: number;
  /** Anzahl Absätze (durch Leerzeilen getrennt). */
  absaetze: number;
  /** Ø Wörter pro Satz, auf eine Dezimale gerundet (0 bei leerem Text). */
  oeWpS: number;
}

/**
 * Struktur-Kennzahlen eines Textes (reine Funktion) — Länge und Satzbau-
 * Komplexität. Ergänzt die vokabelbasierte Bekannt-Quote um eine von der
 * Wortkenntnis UNABHÄNGIGE Einschätzung.
 */
export function textStatistik(text: string): TextStatistik {
  const woerter = (text.match(WORT_RE) ?? []).length;
  const saetze = woerter === 0 ? 0 : ((text.match(/[.!?…]+/gu) ?? []).length || 1);
  const absaetze = text.split(/\n{2,}/).map((a) => a.trim()).filter(Boolean).length;
  const oeWpS = saetze ? Math.round((woerter / saetze) * 10) / 10 : 0;
  return { woerter, saetze, absaetze, oeWpS };
}

/**
 * Lese-Streak in aufeinanderfolgenden Kalenderwochen (reine Funktion).
 * Zählt ab der aktuellen Woche rückwärts, solange lückenlos Wochen mit
 * mindestens einem gelesenen Wort vorliegen. Tolerant: ist die aktuelle
 * Woche noch leer (Woche läuft), startet der Streak bei der Vorwoche —
 * analog zur toleranten Tages-Streak-Logik im Rest des Projekts.
 *
 * @param verlauf Wochen-Verlauf wie von `leseVerlauf()` ({ woche, anzahl }).
 * @param jetzt Bezugsdatum (Standard: heute) — für deterministische Tests.
 */
export function leseStreakWochen(
  verlauf: { woche: string; anzahl: number }[],
  jetzt: Date = new Date(),
): number {
  const belegt = new Set(verlauf.filter((w) => w.anzahl > 0).map((w) => w.woche));
  if (belegt.size === 0) return 0;

  const wocheVor = (offset: number): string => {
    const d = new Date(jetzt);
    d.setDate(d.getDate() - offset * 7);
    return leseWoche(d);
  };

  // Startpunkt bestimmen: aktuelle Woche, sonst (tolerant) die Vorwoche.
  let start: number;
  if (belegt.has(wocheVor(0))) start = 0;
  else if (belegt.has(wocheVor(1))) start = 1;
  else return 0;

  let streak = 0;
  // Obergrenze rein defensiv (Wochen-Schlüssel rückwärts sind stets verschieden).
  for (let i = start; i < start + 600; i++) {
    if (belegt.has(wocheVor(i))) streak++;
    else break;
  }
  return streak;
}
