import type { DB, Gewohnheit } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

const STREAK_MILESTONES = [7, 14, 30, 50, 100];

export function addGewohnheit(name: string, ico: string, tage?: number[]) {
  return (db: DB) => {
    // tage nur speichern, wenn wirklich eingeschränkt (alle 7 = täglich = undefined)
    const t = tage && tage.length > 0 && tage.length < 7 ? [...tage].sort((a, b) => a - b) : undefined;
    db.gewohnheiten.push({ id: uid(), name, ico: ico || "🏅", checks: [], ...(t ? { tage: t } : {}) });
  };
}

/** Ist die Gewohnheit am Datum d dran? Leeres tage = täglich (500er #352). */
export function istAktivAm(g: Pick<Gewohnheit, "tage">, d: Date = new Date()): boolean {
  return !g.tage?.length || g.tage.includes(d.getDay());
}

/* ===== Skip-Grund (500er #354): krank/Reise — Streak-fair ===== */

export function skipHeute(id: string, grund: string) {
  return (db: DB) => {
    const g = db.gewohnheiten.find((x) => x.id === id);
    if (!g) return;
    if (!g.skips) g.skips = {};
    g.skips[iso(new Date())] = grund.trim() || "pausiert";
  };
}

export function entferneSkipHeute(id: string) {
  return (db: DB) => {
    const g = db.gewohnheiten.find((x) => x.id === id);
    if (g?.skips) delete g.skips[iso(new Date())];
  };
}

export function skipGrundHeute(g: Pick<Gewohnheit, "skips">): string | null {
  return g.skips?.[iso(new Date())] ?? null;
}

/* ===== Gewohnheits-Stapeln (500er #353): „nach X folgt Y" ===== */

export function setzeNach(id: string, nachId: string | null) {
  return (db: DB) => {
    const g = db.gewohnheiten.find((x) => x.id === id);
    if (!g) return;
    if (nachId && nachId !== id) g.nachId = nachId;
    else delete g.nachId;
  };
}

/** Hinweis-Kette: Vorgänger heute erledigt, selbst noch offen & aktiv → dran. */
export function naechsteInKette(gwh: Gewohnheit[], heute = iso(new Date())): { g: Gewohnheit; nach: Gewohnheit }[] {
  const out: { g: Gewohnheit; nach: Gewohnheit }[] = [];
  for (const g of gwh) {
    if (!g.nachId || (g.checks || []).includes(heute) || !istAktivAm(g)) continue;
    const nach = gwh.find((x) => x.id === g.nachId);
    if (nach && (nach.checks || []).includes(heute)) out.push({ g, nach });
  }
  return out;
}

/** ↕ Reihenfolge ändern (500er #370). */
export function verschiebeGewohnheit(id: string, delta: -1 | 1) {
  return (db: DB) => {
    const i = db.gewohnheiten.findIndex((g) => g.id === id);
    const j = i + delta;
    if (i < 0 || j < 0 || j >= db.gewohnheiten.length) return;
    [db.gewohnheiten[i], db.gewohnheiten[j]] = [db.gewohnheiten[j], db.gewohnheiten[i]];
  };
}

export function toggleGewohnheit(id: string, onMilestone?: (streak: number, name: string) => void) {
  return (db: DB) => {
    const g = db.gewohnheiten.find((x) => x.id === id);
    if (!g) return;
    if (!g.checks) g.checks = []; // Selbstheilung: Altdaten ohne checks
    const today = iso(new Date());
    const i = g.checks.indexOf(today);
    if (i >= 0) {
      g.checks.splice(i, 1);
    } else {
      g.checks.push(today);
      const s = calcStreak(g);
      if (STREAK_MILESTONES.includes(s)) onMilestone?.(s, g.name);
    }
  };
}

export function deleteGewohnheit(id: string) {
  return (db: DB) => {
    db.gewohnheiten = db.gewohnheiten.filter((x) => x.id !== id);
  };
}

export function renameGewohnheit(id: string, name: string) {
  return (db: DB) => {
    const g = db.gewohnheiten.find((x) => x.id === id);
    if (g) g.name = name;
  };
}

/** Aktuelle Serie — tolerant: heute noch offen? Dann zählt die Serie ab gestern
 * weiter (EINE Semantik im ganzen OS; HealthOsService nutzt dieselbe Funktion).
 * Wochentag-Gewohnheiten (#352): inaktive Tage werden übersprungen, nicht gezählt. */
export function calcStreak(g: Pick<Gewohnheit, "checks" | "tage" | "skips">): number {
  const checks = new Set(g.checks || []);
  let s = 0;
  const d = new Date();
  if (!checks.has(iso(d))) d.setDate(d.getDate() - 1);
  let wache = 0; // Schutz: bei tage=[] wäre die Schleife sonst theoretisch endlos
  while (wache++ < 3700) {
    // Übersprungene Tage (500er #354, krank/Reise) zählen wie inaktive Tage:
    // sie brechen die Serie nicht, erhöhen sie aber auch nicht.
    if (!istAktivAm(g, d) || g.skips?.[iso(d)]) { d.setDate(d.getDate() - 1); continue; }
    if (!checks.has(iso(d))) break;
    s++;
    d.setDate(d.getDate() - 1);
  }
  return s;
}

export function bestStreak(g: Gewohnheit): number {
  const checks = new Set(g.checks || []);
  if (!checks.size) return 0;
  // Tag für Tag vom ersten Check bis heute — inaktive Wochentage (#352) zählen nicht mit.
  const d = new Date([...checks].sort()[0]);
  const heute = iso(new Date());
  let best = 0;
  let cur = 0;
  while (iso(d) <= heute) {
    if (istAktivAm(g, d) && !g.skips?.[iso(d)]) {
      if (checks.has(iso(d))) { cur++; if (cur > best) best = cur; }
      else cur = 0;
    }
    d.setDate(d.getDate() + 1);
  }
  return best;
}

/* ===== Habit-Insights (500er #371): Erfolgsquote je Wochentag =====
 * Uhrzeiten werden nicht erfasst (checks sind Tages-Daten) — deshalb ehrlich
 * NUR die Tag-Quote der letzten 8 Wochen, keine „beste Uhrzeit". */
export interface TagQuote {
  tag: number; // getDay()
  pct: number;
  faelle: number;
}

export function wochentagQuoten(g: Gewohnheit, wochen = 8, heute = new Date()): TagQuote[] {
  const checks = new Set(g.checks || []);
  const proTag = new Map<number, { aktiv: number; done: number }>();
  for (let i = 1; i <= wochen * 7; i++) {
    const d = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - i);
    if (!istAktivAm(g, d) || g.skips?.[iso(d)]) continue;
    const e = proTag.get(d.getDay()) ?? { aktiv: 0, done: 0 };
    e.aktiv++;
    if (checks.has(iso(d))) e.done++;
    proTag.set(d.getDay(), e);
  }
  return [...proTag.entries()]
    .filter(([, e]) => e.aktiv >= 3)
    .map(([tag, e]) => ({ tag, pct: Math.round((e.done / e.aktiv) * 100), faelle: e.aktiv }))
    .sort((a, b) => b.pct - a.pct);
}

export function rate30(g: Gewohnheit): number {
  const checks = g.checks || [];
  let c = 0;
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    if (checks.includes(iso(d))) c++;
  }
  return Math.round((c / 30) * 100);
}

export interface WeekStat {
  ds: string;
  pct: number;
  day: string;
}

export function weekStats(gwh: Gewohnheit[]): WeekStat[] {
  const days: WeekStat[] = [];
  const names = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = iso(d);
    // Nur an dem Tag aktive Gewohnheiten zählen (#352) — sonst drücken Mo–Fr-Routinen das Wochenende.
    const aktive = gwh.filter((g) => istAktivAm(g, d));
    const pct = aktive.length ? Math.round((aktive.filter((g) => (g.checks || []).includes(ds)).length / aktive.length) * 100) : 0;
    days.push({ ds, pct, day: names[d.getDay()] });
  }
  return days;
}
