import { iso } from "../../../../utils/date";

/* ============================================================
 * 📜 Arena-Verlauf + 🏁 Tages-Bonus (VOLT-Arena-Ausbau, Nutzer-
 * Auftrag 2026-07-10). Geräte-lokal (localStorage) — bewusst kein
 * DB-Rauschen: Spielstände sind Gerätesache, XP fliesst weiterhin
 * ins Elektriker-Konto (SchaltSimService.elektroXp).
 * ============================================================ */

export interface ArenaLauf {
  modus: "runner" | "boss" | "blitz";
  punkte: number;
  richtig: number;
  falsch: number;
  zeit: string; // ISO Datum+Zeit
}

const VERLAUF_KEY = "redOs.arenaVerlauf";
const BONUS_KEY = "redOs.arenaTagesBonus";
const MAX_LAEUFE = 8;

export function leseArenaVerlauf(): ArenaLauf[] {
  try {
    const roh = JSON.parse(localStorage.getItem(VERLAUF_KEY) ?? "[]");
    return Array.isArray(roh) ? roh.slice(0, MAX_LAEUFE) : [];
  } catch {
    return [];
  }
}

export function merkeArenaLauf(lauf: Omit<ArenaLauf, "zeit">): void {
  try {
    const liste = [{ ...lauf, zeit: new Date().toISOString() }, ...leseArenaVerlauf()];
    localStorage.setItem(VERLAUF_KEY, JSON.stringify(liste.slice(0, MAX_LAEUFE)));
  } catch { /* voll/privat — optional */ }
}

/** Trefferquote über die gemerkten Läufe (null = noch keine Antworten). */
export function arenaGenauigkeit(): number | null {
  const laeufe = leseArenaVerlauf();
  const richtig = laeufe.reduce((s, l) => s + l.richtig, 0);
  const gesamt = richtig + laeufe.reduce((s, l) => s + l.falsch, 0);
  return gesamt > 0 ? Math.round((richtig / gesamt) * 100) : null;
}

/** 🏁 Tages-Bonus: der ERSTE Arena-Lauf des Tages bringt +15 Extra-XP. */
export function tagesBonusOffen(): boolean {
  try { return localStorage.getItem(BONUS_KEY) !== iso(new Date()); } catch { return false; }
}

/** Bonus abholen — gibt die Extra-XP zurück (0, wenn heute schon geholt). */
export function holeTagesBonus(): number {
  if (!tagesBonusOffen()) return 0;
  try { localStorage.setItem(BONUS_KEY, iso(new Date())); } catch { /* egal */ }
  return 15;
}
