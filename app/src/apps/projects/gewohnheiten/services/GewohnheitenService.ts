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
/* ⏭ 500er #354: bewusste Skips (krank/Reise …) — zählen weder als Erfolg noch als Riss. */
export function istGeskippt(g: Pick<Gewohnheit, "skips">, isoTag: string): boolean {
  return (g.skips ?? []).some((s) => s.datum === isoTag);
}

export function setzeSkip(id: string, datum: string, grund: string) {
  return (db: DB) => {
    const g = db.gewohnheiten.find((x) => x.id === id);
    if (!g) return;
    if (!Array.isArray(g.skips)) g.skips = [];
    if (!g.skips.some((s) => s.datum === datum)) g.skips.push({ datum, grund });
  };
}

export function entferneSkip(id: string, datum: string) {
  return (db: DB) => {
    const g = db.gewohnheiten.find((x) => x.id === id);
    if (g?.skips) g.skips = g.skips.filter((s) => s.datum !== datum);
  };
}

export function calcStreak(g: Pick<Gewohnheit, "checks" | "tage" | "skips">): number {
  const checks = new Set(g.checks || []);
  let s = 0;
  const d = new Date();
  if (!checks.has(iso(d))) d.setDate(d.getDate() - 1);
  let wache = 0; // Schutz: bei tage=[] wäre die Schleife sonst theoretisch endlos
  while (wache++ < 3700) {
    // Inaktive Wochentage (#352) und bewusste Skips (#354) überspringen die Zählung
    if (!istAktivAm(g, d) || istGeskippt(g, iso(d))) { d.setDate(d.getDate() - 1); continue; }
    if (!checks.has(iso(d))) break;
    s++;
    d.setDate(d.getDate() - 1);
  }
  return s;
}

export function bestStreak(g: Gewohnheit): number {
  const checks = new Set(g.checks || []);
  if (!checks.size) return 0;
  // Tag für Tag vom ersten Check bis heute — inaktive Wochentage (#352) und Skips (#354) zählen nicht mit.
  const d = new Date([...checks].sort()[0]);
  const heute = iso(new Date());
  let best = 0;
  let cur = 0;
  while (iso(d) <= heute) {
    if (istAktivAm(g, d) && !istGeskippt(g, iso(d))) {
      if (checks.has(iso(d))) { cur++; if (cur > best) best = cur; }
      else cur = 0;
    }
    d.setDate(d.getDate() + 1);
  }
  return best;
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
