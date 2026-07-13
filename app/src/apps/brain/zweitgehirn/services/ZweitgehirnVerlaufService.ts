import type { WissenNotiz } from "../../../../database/schema";
import { alleTags } from "../../wissen/services/WissenService";

/* ============================================================
 * 🧠 Zweitgehirn — Frage-Verlauf (localStorage) + Frage-Vorschläge.
 * Nur UI-Komfort; die Antwort-Logik bleibt in ZweitgehirnService (pur).
 * ============================================================ */

const KEY = "redOs.zweitgehirnVerlauf";
const CAP = 8;

export function frageVerlauf(): string[] {
  try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
}

export function merkeFrage(frage: string): string[] {
  const f = frage.trim();
  if (!f) return frageVerlauf();
  const liste = [f, ...frageVerlauf().filter((x) => x !== f)].slice(0, CAP);
  try { localStorage.setItem(KEY, JSON.stringify(liste)); } catch { /* egal */ }
  return liste;
}

export function loescheVerlauf(): void {
  try { localStorage.removeItem(KEY); } catch { /* egal */ }
}

const PIN_KEY = "redOs.zweitgehirnPins";
const PIN_CAP = 12;

/** Angepinnte Lieblingsfragen (localStorage). */
export function gepinnteFragen(): string[] {
  try { const v = JSON.parse(localStorage.getItem(PIN_KEY) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
}

/** Frage anpinnen/lösen; gibt die neue Pin-Liste zurück. */
export function togglePin(frage: string): string[] {
  const f = frage.trim();
  if (!f) return gepinnteFragen();
  const vorhanden = gepinnteFragen();
  const liste = vorhanden.includes(f) ? vorhanden.filter((x) => x !== f) : [f, ...vorhanden].slice(0, PIN_CAP);
  try { localStorage.setItem(PIN_KEY, JSON.stringify(liste)); } catch { /* egal */ }
  return liste;
}

const LOG_KEY = "redOs.zweitgehirnAntworten";
const LOG_CAP = 15;
export interface AntwortLogEintrag { frage: string; auszug: string; modus: string }

/** Beantwortete Fragen mit Antwort-Auszug (localStorage, gekappt). */
export function antwortLog(): AntwortLogEintrag[] {
  try { const v = JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
}

/** Legt eine beantwortete Frage im Log ab (neueste zuerst, dedupliziert nach Frage). */
export function merkeAntwort(frage: string, antwort: string, modus: string): AntwortLogEintrag[] {
  const f = frage.trim();
  if (!f) return antwortLog();
  const eintrag: AntwortLogEintrag = { frage: f, auszug: antwort.replace(/\[\d{1,3}\]/g, "").trim().slice(0, 160), modus };
  const liste = [eintrag, ...antwortLog().filter((x) => x.frage !== f)].slice(0, LOG_CAP);
  try { localStorage.setItem(LOG_KEY, JSON.stringify(liste)); } catch { /* egal */ }
  return liste;
}

export function loescheAntwortLog(): void {
  try { localStorage.removeItem(LOG_KEY); } catch { /* egal */ }
}

const SUCHE_KEY = "redOs.zweitgehirnSuchen";
const SUCHE_CAP = 12;

/** Gespeicherte Suchanfragen (localStorage). */
export function gespeicherteSuchen(): string[] {
  try { const v = JSON.parse(localStorage.getItem(SUCHE_KEY) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
}

/** Suche speichern/entfernen (Toggle); gibt die neue Liste zurück. */
export function toggleSuche(q: string): string[] {
  const s = q.trim();
  if (!s) return gespeicherteSuchen();
  const v = gespeicherteSuchen();
  const liste = v.includes(s) ? v.filter((x) => x !== s) : [s, ...v].slice(0, SUCHE_CAP);
  try { localStorage.setItem(SUCHE_KEY, JSON.stringify(liste)); } catch { /* egal */ }
  return liste;
}

/** Frage-Vorschläge aus den häufigsten #tags der Notizen. */
export function vorschlaege(notizen: WissenNotiz[], max = 5): string[] {
  return alleTags(notizen)
    .slice(0, max)
    .map((t) => `Was habe ich über ${t.tag} notiert?`);
}

/** Deterministische „Frage des Tages" aus den Tags (rotiert per Tagesindex). Reine Funktion. */
export function frageDesTages(notizen: WissenNotiz[], tagIndex: number): string | null {
  const tags = alleTags(notizen);
  if (!tags.length) return null;
  const t = tags[((tagIndex % tags.length) + tags.length) % tags.length];
  return `Was weiß ich über ${t.tag}? Fasse meine Notizen zusammen.`;
}
