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

/** Frage-Vorschläge aus den häufigsten #tags der Notizen. */
export function vorschlaege(notizen: WissenNotiz[], max = 5): string[] {
  return alleTags(notizen)
    .slice(0, max)
    .map((t) => `Was habe ich über ${t.tag} notiert?`);
}
