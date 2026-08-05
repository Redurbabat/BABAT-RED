/* ============================================================
 * 🗓 RED Arbeitszeit — Arbeitszeit-Rechner (projects-Domäne).
 * Reine, testbare Zeit-Logik + gerätelokaler Wochen-Store.
 * Start/Ende/Pause → Netto; Wochensumme; Über-/Unterzeit gegen Soll.
 * Nachtschicht: Ende < Start zählt als Folgetag.
 * ============================================================ */

export interface TagEintrag { tag: string; start: string; ende: string; pauseMin: number; }

const KEY = "redOs.arbeitszeit";
export const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

/** "HH:MM" → Minuten seit 0 Uhr (null bei Unfug). */
export function parseHHMM(s: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const h = +m[1], min = +m[2];
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

/** Netto-Arbeitsminuten eines Tages (null bei ungültig/leer). */
export function nettoMinuten(start: string, ende: string, pauseMin: number): number | null {
  const s = parseHHMM(start), e = parseHHMM(ende);
  if (s == null || e == null) return null;
  let dauer = e - s;
  if (dauer < 0) dauer += 24 * 60; // Nachtschicht über Mitternacht
  const netto = dauer - (pauseMin > 0 ? pauseMin : 0);
  return Math.max(0, netto);
}

/** Minuten → "8:24 h". */
export function formatStd(minuten: number): string {
  const m = Math.max(0, Math.round(minuten));
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} h`;
}
/** Minuten → Dezimalstunden (z. B. 8.4). */
export function dezimalStd(minuten: number): number {
  return Math.round((minuten / 60) * 100) / 100;
}

/** Summe der Netto-Minuten aller Tage. */
export function wocheNetto(tage: TagEintrag[]): number {
  return tage.reduce((acc, t) => acc + (nettoMinuten(t.start, t.ende, t.pauseMin) ?? 0), 0);
}

/** Über-/Unterzeit (Ist − Soll) in Minuten; Soll in Stunden. */
export function ueberzeitMinuten(istMinuten: number, sollStunden: number): number {
  return istMinuten - Math.round(sollStunden * 60);
}

/** Vorzeichenbehaftete Anzeige „+1:30 h" / „−0:45 h". */
export function formatDiff(minuten: number): string {
  const v = minuten >= 0 ? "+" : "−";
  return `${v}${formatStd(Math.abs(minuten))}`;
}

/** Leere Woche (Mo–So). */
export function leereWoche(): TagEintrag[] {
  return WOCHENTAGE.map((tag) => ({ tag, start: "", ende: "", pauseMin: 0 }));
}

// ---- gerätelokaler Store ----
export function lese(): TagEintrag[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(arr) || arr.length !== 7) return leereWoche();
    return arr.map((t, i) => ({ tag: WOCHENTAGE[i], start: String(t?.start ?? ""), ende: String(t?.ende ?? ""), pauseMin: Number(t?.pauseMin) || 0 }));
  } catch { return leereWoche(); }
}
export function speichere(tage: TagEintrag[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(tage)); } catch { /* ignore */ }
}
