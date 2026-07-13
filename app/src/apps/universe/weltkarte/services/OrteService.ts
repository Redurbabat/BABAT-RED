/* ============================================================
 * 📍 Welt-karte Orte — Lesezeichen (Favoriten-Orte) + zuletzt besuchte Orte.
 * Klein, lokal (localStorage). Rein für den Schnellzugriff im RED-Wrapper.
 * ============================================================ */

const LZ_KEY = "redOs.weltkarteLesezeichen";
const LETZTE_KEY = "redOs.weltkarteLetzte";
const LZ_CAP = 24;
const LETZTE_CAP = 8;

function lese(key: string): string[] {
  try { const v = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(v) ? v : []; }
  catch { return []; }
}
function schreibe(key: string, liste: string[]) {
  try { localStorage.setItem(key, JSON.stringify(liste)); } catch { /* egal */ }
}

export function lesezeichen(): string[] { return lese(LZ_KEY); }
export function istLesezeichen(ort: string): boolean { return lese(LZ_KEY).includes(ort.trim()); }

/** Lesezeichen an-/abwählen; gibt die neue Liste zurück. */
export function toggleLesezeichen(ort: string): string[] {
  const o = ort.trim();
  if (!o) return lesezeichen();
  const v = lese(LZ_KEY);
  const liste = v.includes(o) ? v.filter((x) => x !== o) : [o, ...v].slice(0, LZ_CAP);
  schreibe(LZ_KEY, liste);
  return liste;
}

export function letzteOrte(): string[] { return lese(LETZTE_KEY); }

const EBENEN_KEY = "redOs.weltkarteEbenen";
/** Gespeicherter Ebenen-Zustand (Ebene → an/aus). */
export function leseEbenen(fallback: Record<string, boolean>): Record<string, boolean> {
  try { const v = JSON.parse(localStorage.getItem(EBENEN_KEY) || "null"); return v && typeof v === "object" ? v : fallback; }
  catch { return fallback; }
}
export function speichereEbenen(ebenen: Record<string, boolean>) {
  try { localStorage.setItem(EBENEN_KEY, JSON.stringify(ebenen)); } catch { /* egal */ }
}

/** Lesezeichen als portable JSON-Zeichenkette. */
export function exportLesezeichen(): string {
  return JSON.stringify({ lesezeichen: lese(LZ_KEY) });
}
/** Lesezeichen aus JSON übernehmen (additiv, dedupliziert); gibt die neue Liste zurück. */
export function importLesezeichen(json: string): string[] {
  try {
    const daten = JSON.parse(json);
    const neu: string[] = Array.isArray(daten?.lesezeichen) ? daten.lesezeichen.filter((x: unknown) => typeof x === "string") : [];
    const liste = [...new Set([...lese(LZ_KEY), ...neu])].slice(0, LZ_CAP);
    schreibe(LZ_KEY, liste);
    return liste;
  } catch { return lese(LZ_KEY); }
}

/** Merkt einen gerade angesprungenen Ort (neueste zuerst, dedupliziert). */
export function merkeSprung(ort: string): string[] {
  const o = ort.trim();
  if (!o) return letzteOrte();
  const liste = [o, ...lese(LETZTE_KEY).filter((x) => x !== o)].slice(0, LETZTE_CAP);
  schreibe(LETZTE_KEY, liste);
  return liste;
}
