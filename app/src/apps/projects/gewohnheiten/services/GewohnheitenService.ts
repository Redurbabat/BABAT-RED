import type { DB, Gewohnheit } from "../../../../database/schema";
import { uid } from "../../../../database/store";
import { iso } from "../../../../utils/date";

const STREAK_MILESTONES = [7, 14, 30, 50, 100];

export function addGewohnheit(name: string, ico: string) {
  return (db: DB) => {
    db.gewohnheiten.push({ id: uid(), name, ico: ico || "🏅", checks: [] });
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
 * weiter (EINE Semantik im ganzen OS; HealthOsService nutzt dieselbe Funktion). */
export function calcStreak(g: Pick<Gewohnheit, "checks">): number {
  const checks = new Set(g.checks || []);
  let s = 0;
  const d = new Date();
  if (!checks.has(iso(d))) d.setDate(d.getDate() - 1);
  while (checks.has(iso(d))) {
    s++;
    d.setDate(d.getDate() - 1);
  }
  return s;
}

export function bestStreak(g: Gewohnheit): number {
  const checks = [...(g.checks || [])].sort();
  let best = 0;
  let cur = 0;
  for (let i = 0; i < checks.length; i++) {
    if (i === 0) {
      cur = 1;
    } else {
      const diff = (new Date(checks[i]).getTime() - new Date(checks[i - 1]).getTime()) / 86400000;
      cur = diff === 1 ? cur + 1 : 1;
    }
    if (cur > best) best = cur;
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
    const pct = gwh.length ? Math.round((gwh.filter((g) => (g.checks || []).includes(ds)).length / gwh.length) * 100) : 0;
    days.push({ ds, pct, day: names[d.getDay()] });
  }
  return days;
}
