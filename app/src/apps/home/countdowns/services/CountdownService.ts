/* ============================================================
 * 📅 RED Countdowns — Ereignis-Countdowns (home-Domäne).
 * Reine Datums-/Listen-Logik (getestet) + gerätelokaler Store
 * (localStorage `redOs.countdowns`, wie favoriten/adaptiveUi —
 * bewusst NICHT in der Haupt-DB, kein Schema-Eingriff).
 * ============================================================ */

import { iso } from "../../../../utils/date";

export interface Countdown { id: string; titel: string; datum: string; emoji: string; }

const KEY = "redOs.countdowns";

/** Ganze Tage von heute bis Zieldatum (negativ = Vergangenheit). */
export function tageBis(zielIso: string, heuteIso: string): number {
  const a = Date.parse(`${heuteIso}T00:00:00`);
  const b = Date.parse(`${zielIso}T00:00:00`);
  if (isNaN(a) || isNaN(b)) return NaN;
  return Math.round((b - a) / 86_400_000);
}

/** Menschliche Rest-Beschreibung. */
export function restText(tage: number): string {
  if (isNaN(tage)) return "—";
  if (tage === 0) return "heute! 🎉";
  if (tage === 1) return "morgen";
  if (tage === -1) return "gestern";
  if (tage > 0) return `in ${tage} Tagen`;
  return `vor ${Math.abs(tage)} Tagen`;
}

/** Wochen/Monate-Zusatz für größere Abstände. */
export function grobText(tage: number): string {
  const a = Math.abs(tage);
  if (a < 14) return "";
  if (a < 60) return `≈ ${Math.round(a / 7)} Wochen`;
  return `≈ ${Math.round(a / 30.44)} Monate`;
}

/** Sortiert: kommende zuerst (aufsteigend), vergangene danach. */
export function sortiere(list: Countdown[], heuteIso: string): Countdown[] {
  return list.slice().sort((x, y) => {
    const tx = tageBis(x.datum, heuteIso), ty = tageBis(y.datum, heuteIso);
    const zx = tx >= 0, zy = ty >= 0;
    if (zx !== zy) return zx ? -1 : 1;         // kommende vor vergangenen
    return zx ? tx - ty : ty - tx;             // kommende aufsteigend, vergangene jüngste zuerst
  });
}

/** Countdown hinzufügen (rein). */
export function fuegeHinzu(list: Countdown[], c: Omit<Countdown, "id">, id: string): Countdown[] {
  return [...list, { ...c, id }];
}
/** Countdown entfernen (rein). */
export function entferne(list: Countdown[], id: string): Countdown[] {
  return list.filter((c) => c.id !== id);
}

/** Heute als ISO (lokale Tagesgrenze). */
export function heute(): string {
  return iso(new Date());
}

// ---- gerätelokaler Store ----
export function lese(): Countdown[] {
  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter((c) => c && typeof c.datum === "string" && typeof c.titel === "string") : [];
  } catch { return []; }
}
export function speichere(list: Countdown[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100))); } catch { /* voll — ignorieren */ }
}
