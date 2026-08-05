/* 📉 RED Lexis — Adaptive Neue-Wörter-Rate (500er #95, Opt-in).
 * Senkt das Tagesziel für NEUE Wörter automatisch, wenn die Erfolgs-Quote
 * der letzten Tage < 60 % liegt — rein abgeleitet aus vorhandenen Lexis-Daten
 * (lernVerlauf = Bewertungen/Tag, fehler = falsch/schwer bewertete Wörter).
 * Standard AUS. Der Opt-in-Schalter + der letzte Anpass-Stand liegen als
 * WINZIGER Zustand in localStorage (nicht im Schema). Die SR-Engine bleibt
 * unberührt — angepasst wird nur das bestehende Tagesziel über setzeTagesziel. */

import type { DB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { leseLexis } from "./LexisService";

const AN_KEY = "redOs.lexisAdaptivRate";
const STAND_KEY = "redOs.lexisAdaptivStand";

export const QUOTE_SCHWELLE = 0.6;   // < 60 % → senken
const FENSTER_TAGE = 7;              // Betrachtungszeitraum
const MIN_BEWERTUNGEN = 10;          // erst ab so vielen Bewertungen aussagekräftig
const MIN_ZIEL = 3;                  // nie unter dieses Tagesziel senken

export type AdaptivStand = { datum: string; von: number; auf: number; quote: number };

export function leseAdaptivAn(): boolean {
  try { return localStorage.getItem(AN_KEY) === "1"; } catch { return false; }
}
export function setzeAdaptivAn(an: boolean): void {
  try { localStorage.setItem(AN_KEY, an ? "1" : "0"); } catch { /* Speicher gesperrt */ }
}
export function leseAdaptivStand(): AdaptivStand | null {
  try {
    const r = localStorage.getItem(STAND_KEY);
    return r ? (JSON.parse(r) as AdaptivStand) : null;
  } catch { return null; }
}
export function schreibeAdaptivStand(s: AdaptivStand): void {
  try { localStorage.setItem(STAND_KEY, JSON.stringify(s)); } catch { /* Speicher gesperrt */ }
}

/** Erfolgs-Quote der letzten `tage` Tage der aktiven Sprache.
 * Quote = (Bewertungen − falsch/schwer) / Bewertungen. Null, wenn zu
 * wenig Daten. Konservativ: die Fehlerliste ist gekappt, mögliche
 * Untererfassung hebt die Quote eher an (kein Über-Auslösen). */
export function erfolgsQuote(db: DB, tage = FENSTER_TAGE):
  { quote: number; bewertungen: number; fehler: number } | null {
  const l = leseLexis(db);
  const s = l.sprachen[l.aktiv];
  if (!s) return null;
  const verlauf = s.lernVerlauf ?? {};
  const fehler = s.fehler ?? [];

  const fenster = new Set<string>();
  for (let i = 0; i < tage; i++) fenster.add(iso(new Date(Date.now() - i * 86400000)));

  let bewertungen = 0;
  for (const tag of fenster) bewertungen += verlauf[tag] ?? 0;
  if (bewertungen < MIN_BEWERTUNGEN) return null;

  let fehlerN = 0;
  for (const f of fehler) if (fenster.has(f.datum)) fehlerN++;

  const quote = Math.max(0, Math.min(1, (bewertungen - fehlerN) / bewertungen));
  return { quote, bewertungen, fehler: fehlerN };
}

export type AdaptivEmpfehlung = {
  quote: number;
  bewertungen: number;
  fehler: number;
  tagesziel: number;
  empfohlen: number;
  /** true = Quote < Schwelle UND Empfehlung liegt unter dem aktuellen Ziel. */
  senken: boolean;
};

/** Empfehlung berechnen (nur senken, nie erhöhen). Null bei zu wenig Daten. */
export function adaptivEmpfehlung(db: DB): AdaptivEmpfehlung | null {
  const q = erfolgsQuote(db);
  if (!q) return null;
  const tagesziel = leseLexis(db).tagesziel;
  const empfohlen = Math.max(MIN_ZIEL, Math.round(tagesziel * 0.6));
  const senken = q.quote < QUOTE_SCHWELLE && empfohlen < tagesziel;
  return { ...q, tagesziel, empfohlen, senken };
}
