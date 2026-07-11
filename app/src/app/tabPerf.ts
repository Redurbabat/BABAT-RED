/* ============================================================
 * ⏱ Umschaltzeit je Bereich (Team Control #48) — misst, wie lange
 * ein Tab-Wechsel bis zum ersten Bild braucht. `markStart` wird in
 * App.navigate() gesetzt, `messeEnde` nach dem Commit (App-Effekt)
 * über Doppel-rAF ausgewertet und als laufender Mittelwert je Tab in
 * localStorage gehalten. Rein lokal, ohne KI. Warme Wechsel sind
 * exakt; kalte Erstladung (Lazy-Chunk) wird eher optimistisch
 * gemessen — daher als „Ø Umschaltzeit" gelabelt.
 * ============================================================ */

const KEY = "redOs.tabPerf";

export interface TabPerf { n: number; ms: number; max: number }

let pending: { tab: string; t: number } | null = null;

export function markStart(tab: string) {
  pending = { tab, t: performance.now() };
}

export function leseTabPerf(): Record<string, TabPerf> {
  try {
    const raw = localStorage.getItem(KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === "object" ? obj : {};
  } catch { return {}; }
}

/** Nach dem Commit aufrufen — misst per Doppel-rAF bis zum Paint. */
export function messeEnde() {
  const p = pending;
  pending = null;
  if (!p || typeof requestAnimationFrame === "undefined") return;
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const ms = performance.now() - p.t;
    if (ms <= 0 || ms > 60_000) return; // Ausreißer/Hintergrund-Tab verwerfen
    try {
      const all = leseTabPerf();
      const cur = all[p.tab] ?? { n: 0, ms: 0, max: 0 };
      cur.ms = (cur.ms * cur.n + ms) / (cur.n + 1); // laufender Mittelwert
      cur.n += 1;
      cur.max = Math.max(cur.max, ms);
      all[p.tab] = cur;
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch { /* egal */ }
  }));
}
