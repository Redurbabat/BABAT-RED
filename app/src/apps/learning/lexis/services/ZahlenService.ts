/* 🔢 RED Lexis — Zahlen-Trainer-Datenquelle (500er #92).
 * Baut die Trainings-Zahlen aus ZWEI Quellen, ohne Fremddaten:
 *   1) „Zahlwörter": echte Zahlwörter aus dem Wörterbuch (art: "zahl") —
 *      der numerische Wert wird aus der deutschen Übersetzung abgeleitet
 *      (DE_ZAHL). So werden vorhandene Zahlen (z. B. Kurmancî yek/du/sê …)
 *      wiederverwendet statt gedoppelt.
 *   2) „Ziffern": frisch generierte Zahlen 0–100 (Fallback bzw. für Sprachen
 *      mit TTS-Stimme, aber ohne Zahlwörter im Wörterbuch).
 * Rein lesend/deterministisch, kein Speicher, keine KI. */

import type { LexisWort } from "../../../../database/schema";

export type ZahlItem = {
  zahl: number;
  /** Zielsprachen-Text, der vorgelesen/angezeigt wird (Zahlwort oder Ziffer). */
  wort: string;
};

/** Deutsche Zahlwörter → Wert. Deckt genau die im Starter-Lexikon
 * vorhandenen Zahl-Übersetzungen (1–12, Zehner, hundert, tausend) ab. */
const DE_ZAHL: Record<string, number> = {
  null: 0, eins: 1, ein: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, funf: 5,
  sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, zwolf: 12,
  dreizehn: 13, vierzehn: 14, fünfzehn: 15, sechzehn: 16, siebzehn: 17,
  achtzehn: 18, neunzehn: 19, zwanzig: 20, dreißig: 30, dreissig: 30,
  vierzig: 40, fünfzig: 50, funfzig: 50, sechzig: 60, siebzig: 70,
  achtzig: 80, neunzig: 90, hundert: 100, tausend: 1000,
};

/** Numerischen Wert aus der deutschen Übersetzung eines Zahl-Worts lesen. */
function werteAus(uebers: string): number | null {
  const key = uebers.trim().toLowerCase().split(/[\s,;/(]/)[0];
  return key in DE_ZAHL ? DE_ZAHL[key] : null;
}

/** Zahlwörter aus dem Wörterbuch der aktiven Sprache (art: "zahl"),
 * dedupliziert nach Wert und aufsteigend sortiert. */
export function zahlenAusWoerter(woerter: LexisWort[]): ZahlItem[] {
  const proWert = new Map<number, ZahlItem>();
  for (const w of woerter) {
    if (w.art !== "zahl") continue;
    const zahl = werteAus(w.uebers);
    if (zahl === null || proWert.has(zahl)) continue;
    proWert.set(zahl, { zahl, wort: w.wort });
  }
  return [...proWert.values()].sort((a, b) => a.zahl - b.zahl);
}

/** Zufällige Ziffern-Aufgabe 0…max (Fallback ohne Zahlwörter). */
export function generiereZiffer(max = 100): ZahlItem {
  const zahl = Math.floor(Math.random() * (max + 1));
  return { zahl, wort: String(zahl) };
}

/** Nächste Aufgabe ziehen — nicht dieselbe wie die letzte (wenn möglich). */
export function naechsteAufgabe(pool: ZahlItem[], letzte?: number): ZahlItem {
  if (pool.length === 0) return generiereZiffer();
  if (pool.length === 1) return pool[0];
  let kandidat = pool[Math.floor(Math.random() * pool.length)];
  for (let i = 0; i < 6 && kandidat.zahl === letzte; i++) {
    kandidat = pool[Math.floor(Math.random() * pool.length)];
  }
  return kandidat;
}
