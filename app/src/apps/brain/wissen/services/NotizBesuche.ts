/* ============================================================
 * 🔥 Notiz-Besuche (Block 3 #21 Heatmap): zählt LOKAL, wie oft eine
 * Notiz geöffnet wurde — rein in localStorage, nie in der DB (kein
 * Datenpaket, kein Cloud-Sync). Speist das Heatmap-Overlay im Graph:
 * oft besuchte Knoten glühen wärmer. Bewusst schlicht & kappt sich
 * selbst, damit der Key klein bleibt.
 * ============================================================ */

const KEY = "redOs.notizBesuche";
const MAX_EINTRAEGE = 400;

export type Besuche = Record<string, number>;

export function leseBesuche(): Besuche {
  try {
    const roh = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return roh && typeof roh === "object" ? (roh as Besuche) : {};
  } catch {
    return {};
  }
}

/** Zählt einen Besuch der Notiz +1. Kappt bei Überlauf die seltensten weg. */
export function merkeBesuch(id: string): void {
  if (!id) return;
  try {
    const b = leseBesuche();
    b[id] = (b[id] ?? 0) + 1;
    let eintraege = Object.entries(b);
    if (eintraege.length > MAX_EINTRAEGE) {
      eintraege = eintraege.sort((a, b) => b[1] - a[1]).slice(0, MAX_EINTRAEGE);
    }
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(eintraege)));
  } catch { /* Zählung ist Beiwerk — nie den Ablauf stören */ }
}

/** Höchste Besuchszahl (für die Normierung der Heatmap). */
export function maxBesuch(b: Besuche): number {
  let m = 0;
  for (const v of Object.values(b)) if (v > m) m = v;
  return m;
}
