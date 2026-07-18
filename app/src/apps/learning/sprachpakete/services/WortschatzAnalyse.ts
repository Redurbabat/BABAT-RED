import type { PaketWort, Thema } from "./SprachpaketeService";

/* ============================================================
 * 📊 Wortschatz-Analyse — reine Ableitungen für Sprach-Pakete.
 * Ergänzt LernwerkzeugService: dort stehen Verteilungen (cefr/pos) und die
 * Ein-Thema-Quote (themaFortschritt). Hier sind die AGGREGATE, die es noch
 * nicht gab: Themen-Übersicht über alle Themen, Wortschatz-Kennzahlen und
 * die Sitzungs-Zusammenfassung. Keine Seiteneffekte, kein Speicher.
 * ============================================================ */

export interface ThemenUebersicht {
  anzahl: number;          // Themen mit ≥1 Wort in dieser Sprache
  abgeschlossen: number;   // davon zu 100 % gelernt
  gesamtWoerter: number;   // Wörter über alle Themen dieser Sprache
  gelernteWoerter: number;
  prozent: number;         // gelernteWoerter / gesamtWoerter, gerundet
  schwaechstes: { titel: string; prozent: number } | null; // niedrigster Fortschritt (< 100 %)
}

/**
 * Aggregiert den Lernfortschritt über ALLE Themen einer Sprache (reine Funktion).
 * Themen ohne Wörter in dieser Sprache werden übersprungen. Bei Gleichstand
 * gewinnt das zuerst gefundene Thema als „schwächstes".
 */
export function themenUebersicht(themen: Thema[], code: string, gelernt: Set<string>): ThemenUebersicht {
  let anzahl = 0, abgeschlossen = 0, gesamtWoerter = 0, gelernteWoerter = 0;
  let schwaechstes: { titel: string; prozent: number } | null = null;
  for (const t of themen) {
    const woerter = t.woerter[code] ?? [];
    if (!woerter.length) continue;
    anzahl++;
    const treffer = woerter.filter((w) => gelernt.has(w.w)).length;
    gesamtWoerter += woerter.length;
    gelernteWoerter += treffer;
    const p = Math.round((treffer / woerter.length) * 100);
    if (p >= 100) abgeschlossen++;
    else if (!schwaechstes || p < schwaechstes.prozent) schwaechstes = { titel: t.titel, prozent: p };
  }
  const prozent = gesamtWoerter > 0 ? Math.round((gelernteWoerter / gesamtWoerter) * 100) : 0;
  return { anzahl, abgeschlossen, gesamtWoerter, gelernteWoerter, prozent, schwaechstes };
}

export interface WortschatzInfo {
  gesamt: number;
  mitBeispiel: number;      // Einträge mit Beispielsatz
  mitIpa: number;           // Einträge mit Lautschrift
  mitCefr: number;          // Einträge mit Niveau-Angabe
  durchschnittsLaenge: number; // Ø Zeichen im Lemma, gerundet
  laengstesWort: string;
}

/** Kennzahlen über einen Wortschatz (reine Funktion, für die Statistik-Ansicht). */
export function wortschatzInfo(woerter: PaketWort[]): WortschatzInfo {
  let mitBeispiel = 0, mitIpa = 0, mitCefr = 0, laengeSumme = 0, laengstesWort = "";
  for (const w of woerter) {
    if (w.bsp?.t) mitBeispiel++;
    if (w.ipa) mitIpa++;
    if (w.cefr) mitCefr++;
    laengeSumme += w.w.length;
    if (w.w.length > laengstesWort.length) laengstesWort = w.w;
  }
  const durchschnittsLaenge = woerter.length ? Math.round(laengeSumme / woerter.length) : 0;
  return { gesamt: woerter.length, mitBeispiel, mitIpa, mitCefr, durchschnittsLaenge, laengstesWort };
}

export interface SitzungAntwort { wort: string; richtig: boolean }
export interface SitzungBericht {
  gesehen: number;
  richtig: number;
  prozent: number;
  fehler: string[];   // eindeutige falsch beantwortete Wörter (Reihenfolge des ersten Fehlers)
  note: string;
  emoji: string;
}

/**
 * Fasst eine Übungs-Sitzung zusammen (reine Funktion): Quote, Motivations-Note
 * und die eindeutigen Fehler-Wörter zum gezielten Wiederholen.
 */
export function baueSitzungBericht(antworten: SitzungAntwort[]): SitzungBericht {
  const gesehen = antworten.length;
  const richtig = antworten.filter((a) => a.richtig).length;
  const prozent = gesehen > 0 ? Math.round((richtig / gesehen) * 100) : 0;
  const fehler = [...new Set(antworten.filter((a) => !a.richtig).map((a) => a.wort))];
  let note = "Weiter üben", emoji = "📚";
  if (gesehen === 0) { note = "Noch keine Antworten"; emoji = "📝"; }
  else if (prozent >= 90) { note = "Ausgezeichnet"; emoji = "🏆"; }
  else if (prozent >= 70) { note = "Gut gemacht"; emoji = "🎉"; }
  else if (prozent >= 50) { note = "Solide — dranbleiben"; emoji = "💪"; }
  return { gesehen, richtig, prozent, fehler, note, emoji };
}
