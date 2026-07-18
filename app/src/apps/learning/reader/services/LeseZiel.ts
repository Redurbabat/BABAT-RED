/* 🎯 Lese-Tagesziel — geräte-lokales Wörter-pro-Tag-Ziel + heutiger
 * Fortschritt. Ergänzt die WOCHEN-Statistik (LeseStatService) um eine
 * TAGES-Granularität: „Wie viel habe ich HEUTE gelesen — reicht das fürs
 * Tagesziel?". Reine Fortschritts-Ableitung (getestet) + dünne
 * localStorage-Wrapper. Wortzählung kommt aus `textStatistik` (EINE Quelle
 * der Wahrheit, Regel 6) — kein zweites Wort-Regex. Kein DB/Schema-Speicher. */

import { iso } from "../../../../utils/date";
import { textStatistik } from "./LeseAnalyse";

const ZIEL_KEY = "redOs.leseTagesziel";
const TAGE_KEY = "redOs.leseTage";

/** Standard-Tagesziel in Wörtern, falls der Nutzer keins gesetzt hat. */
export const STANDARD_TAGESZIEL = 50;

export interface TagesFortschritt {
  /** Heute gelesene Wörter (nie negativ, ganzzahlig). */
  gelesen: number;
  /** Ziel-Wörter (nie negativ, ganzzahlig). */
  ziel: number;
  /** Erreichter Anteil in Prozent, auf [0..100] begrenzt und gerundet. */
  prozent: number;
  /** true, sobald das Ziel (bei Ziel > 0) erreicht oder übertroffen ist. */
  erreicht: boolean;
  /** Noch fehlende Wörter bis zum Ziel (nie negativ). */
  verbleibend: number;
}

/**
 * Reine Fortschritts-Ableitung aus gelesenen Wörtern und Tagesziel.
 * Robust gegen Unsinns-Eingaben (negativ/NaN/Kommazahlen → geerdet).
 * Ziel 0 liefert 0 % und nie „erreicht" (kein Division-durch-Null).
 */
export function tagesFortschritt(gelesen: number, ziel: number): TagesFortschritt {
  const g = Math.max(0, Math.floor(Number(gelesen) || 0));
  const z = Math.max(0, Math.floor(Number(ziel) || 0));
  const prozent = z > 0 ? Math.min(100, Math.round((g / z) * 100)) : 0;
  return {
    gelesen: g,
    ziel: z,
    prozent,
    erreicht: z > 0 && g >= z,
    verbleibend: Math.max(0, z - g),
  };
}

/** Tagesziel einlesen (geräte-lokal); Standard 50, garantiert > 0. */
export function leseTagesziel(): number {
  try {
    const n = Number(localStorage.getItem(ZIEL_KEY));
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : STANDARD_TAGESZIEL;
  } catch {
    return STANDARD_TAGESZIEL;
  }
}

/** Tagesziel setzen (geräte-lokal); auf mindestens 1 Wort geerdet. */
export function setzeLeseTagesziel(n: number): void {
  const z = Math.max(1, Math.floor(Number(n) || 0));
  try { localStorage.setItem(ZIEL_KEY, String(z)); } catch { /* Speicher voll */ }
}

function tageLesen(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(TAGE_KEY) ?? "{}"); } catch { return {}; }
}

/**
 * Die Wörter eines Textes dem HEUTIGEN Tag zubuchen (geräte-lokal).
 * Nur die letzten 31 Tage bleiben gespeichert. Text ohne Wörter wird
 * ignoriert (kein leerer Eintrag). Lokale Tagesgrenze über `iso()`.
 */
export function verbucheTagesWoerter(text: string): void {
  const anzahl = textStatistik(text).woerter;
  if (anzahl === 0) return;
  const alle = tageLesen();
  const t = iso(new Date());
  alle[t] = (alle[t] ?? 0) + anzahl;
  const keys = Object.keys(alle).sort().slice(-31);
  const gekappt: Record<string, number> = {};
  for (const k of keys) gekappt[k] = alle[k];
  try { localStorage.setItem(TAGE_KEY, JSON.stringify(gekappt)); } catch { /* Speicher voll */ }
}

/** Heute gelesene Wörter (0, wenn heute noch nichts verbucht wurde). */
export function gelesenHeute(): number {
  return tageLesen()[iso(new Date())] ?? 0;
}
