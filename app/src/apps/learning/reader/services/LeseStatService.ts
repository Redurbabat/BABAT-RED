/* 📊 Lese-Statistik (500er #137) — gelesene Wörter je Kalenderwoche,
 * geräte-lokal (localStorage). Rein additiv, keine DB-Belastung.
 * Eine Aufgabe: Wörter zählen und je Woche summieren. */

const KEY = "redOs.leseWoerter";

/** ISO-Kalenderwoche als Schlüssel „YYYY-Www" (Montag-basiert). */
export function leseWoche(d = new Date()): string {
  const dt = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const tag = (dt.getUTCDay() + 6) % 7; // Mo=0
  dt.setUTCDate(dt.getUTCDate() - tag + 3); // Donnerstag der Woche
  const jahr = dt.getUTCFullYear();
  const jan1 = new Date(Date.UTC(jahr, 0, 1));
  const woche = Math.ceil(((dt.getTime() - jan1.getTime()) / 86_400_000 + 1) / 7);
  return `${jahr}-W${String(woche).padStart(2, "0")}`;
}

function lesen(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; }
}

/** Zählt die gelesenen Wörter des Textes zur aktuellen Woche dazu. */
export function verbucheGelesen(text: string) {
  const anzahl = (text.match(/\p{L}[\p{L}\p{M}'’-]*/gu) ?? []).length;
  if (anzahl === 0) return;
  const alle = lesen();
  const w = leseWoche();
  alle[w] = (alle[w] ?? 0) + anzahl;
  // nur die letzten 12 Wochen behalten
  const keys = Object.keys(alle).sort().slice(-12);
  const gekappt: Record<string, number> = {};
  for (const k of keys) gekappt[k] = alle[k];
  try { localStorage.setItem(KEY, JSON.stringify(gekappt)); } catch { /* voll */ }
}

/** Gelesene Wörter dieser Woche (0, wenn noch nichts). */
export function gelesenDieseWoche(): number {
  return lesen()[leseWoche()] ?? 0;
}

/** Wochen-Verlauf (chronologisch, älteste zuerst) — für Trend/Sparkline. */
export function leseVerlauf(): { woche: string; anzahl: number }[] {
  const alle = lesen();
  return Object.keys(alle).sort().map((woche) => ({ woche, anzahl: alle[woche] }));
}

/** Insgesamt gelesene Wörter (Summe aller gespeicherten Wochen). */
export function leseGesamt(): number {
  return Object.values(lesen()).reduce((s, n) => s + n, 0);
}

/** Beste Woche (höchste Wortzahl), oder null. */
export function besteLeseWoche(): { woche: string; anzahl: number } | null {
  const v = leseVerlauf();
  if (!v.length) return null;
  return v.reduce((best, w) => (w.anzahl > best.anzahl ? w : best));
}
