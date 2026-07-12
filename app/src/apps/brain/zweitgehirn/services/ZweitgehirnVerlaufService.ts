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

/** Frage-Vorschläge aus den häufigsten #tags der Notizen. */
export function vorschlaege(notizen: WissenNotiz[], max = 5): string[] {
  return alleTags(notizen)
    .slice(0, max)
    .map((t) => `Was habe ich über ${t.tag} notiert?`);
}
