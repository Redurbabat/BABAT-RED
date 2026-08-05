export interface JassRunde {
  t1: number;
  t2: number;
}

export interface JassSpiel {
  team1: string;
  team2: string;
  ziel: number;
  runden: JassRunde[];
}

const KEY = "redOs.jass";

function sicher(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function neuesSpiel(team1: string, team2: string, ziel: number): JassSpiel {
  return {
    team1: team1.trim() || "Wir",
    team2: team2.trim() || "Ihr",
    ziel: Number.isFinite(ziel) && ziel > 0 ? ziel : 1000,
    runden: [],
  };
}

export function summe(runden: JassRunde[], team: 1 | 2): number {
  return runden.reduce((acc, r) => acc + sicher(team === 1 ? r.t1 : r.t2), 0);
}

export function fuehrend(spiel: JassSpiel): 0 | 1 | 2 {
  const s1 = summe(spiel.runden, 1);
  const s2 = summe(spiel.runden, 2);
  if (s1 === s2) return 0;
  return s1 > s2 ? 1 : 2;
}

export function gewinner(spiel: JassSpiel): string | null {
  const s1 = summe(spiel.runden, 1);
  const s2 = summe(spiel.runden, 2);
  const t1Erreicht = s1 >= spiel.ziel;
  const t2Erreicht = s2 >= spiel.ziel;
  if (!t1Erreicht && !t2Erreicht) return null;
  if (t1Erreicht && t2Erreicht) {
    if (s1 === s2) return null;
    return s1 > s2 ? spiel.team1 : spiel.team2;
  }
  return t1Erreicht ? spiel.team1 : spiel.team2;
}

export function rundeHinzu(spiel: JassSpiel, t1: number, t2: number): JassSpiel {
  return {
    ...spiel,
    runden: [...spiel.runden, { t1: sicher(t1), t2: sicher(t2) }],
  };
}

export function letzteEntferne(spiel: JassSpiel): JassSpiel {
  if (spiel.runden.length === 0) return spiel;
  return { ...spiel, runden: spiel.runden.slice(0, -1) };
}

export function lese(): JassSpiel {
  const fallback = neuesSpiel("Wir", "Ihr", 1000);
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<JassSpiel>;
    if (!parsed || typeof parsed !== "object") return fallback;
    const runden = Array.isArray(parsed.runden)
      ? parsed.runden
          .filter((r): r is JassRunde => !!r && typeof r === "object")
          .map((r) => ({ t1: sicher(Number(r.t1)), t2: sicher(Number(r.t2)) }))
      : [];
    return {
      team1: typeof parsed.team1 === "string" && parsed.team1.trim() ? parsed.team1 : "Wir",
      team2: typeof parsed.team2 === "string" && parsed.team2.trim() ? parsed.team2 : "Ihr",
      ziel: Number.isFinite(parsed.ziel) && (parsed.ziel as number) > 0 ? (parsed.ziel as number) : 1000,
      runden,
    };
  } catch {
    return fallback;
  }
}

export function speichere(v: JassSpiel): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    /* Speicher voll */
  }
}
