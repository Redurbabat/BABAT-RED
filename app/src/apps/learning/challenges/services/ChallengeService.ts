import type { DB, LernChallenge } from "../../../../database/schema";
import { inPapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { leseRedOs, ros } from "../../../brain/wissen/services/WissenService";
import { iso } from "../../../../utils/date";

/* ============================================================
 * 🏁 RED Challenges (Blueprint LEX-007) — 30/60/100-Tage-Challenges.
 * Rein lokal, deterministisch, ohne KI. State additiv unter
 * redOs.challenges (selbstheilend).
 * ============================================================ */

export const CHALLENGE_VORLAGEN = [
  { titel: "30 Tage Vokabeln", icon: "🗣", tage: 30 },
  { titel: "30 Tage Lesen", icon: "📖", tage: 30 },
  { titel: "60 Tage Lernen", icon: "🎓", tage: 60 },
  { titel: "100 Tage Konstanz", icon: "🔥", tage: 100 },
] as const;

/** Lesen (Render): niemals schreiben — leseRedOs liefert eine Kopie. */
export function leseChallenges(db: DB): LernChallenge[] {
  const r = leseRedOs(db);
  return Array.isArray(r.challenges) ? r.challenges : [];
}

/** Schreiben (nur in Mutatoren): ros(db) arbeitet in-place + self-heal. */
function challengesInPlace(db: DB): LernChallenge[] {
  const r = ros(db);
  if (!Array.isArray(r.challenges)) r.challenges = [];
  return r.challenges;
}

export interface ChallengeStatus {
  c: LernChallenge;
  tagNr: number;          // heutiger Tag der Challenge (1-basiert), > tage = vorbei
  erledigt: number;       // abgehakte Tage
  pct: number;            // 0..100
  heuteAbgehakt: boolean;
  streak: number;         // aufeinanderfolgende Tage bis heute/gestern
  vorbei: boolean;        // Zeitraum abgelaufen
}

export function challengeStatus(c: LernChallenge, heute = new Date()): ChallengeStatus {
  const heuteS = iso(heute);
  const startMs = Date.parse(c.start + "T00:00:00Z");
  const tagNr = Math.floor((Date.parse(heuteS + "T00:00:00Z") - startMs) / 86_400_000) + 1;
  const erledigt = c.checks.length;
  const pct = Math.min(100, Math.round((erledigt / Math.max(1, c.tage)) * 100));
  // Streak: von heute (oder gestern, wenn heute noch offen) rückwärts zählen.
  const gesetzt = new Set(c.checks);
  let streak = 0;
  const cursor = new Date(heute);
  if (!gesetzt.has(iso(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (gesetzt.has(iso(cursor))) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
  return {
    c, tagNr, erledigt, pct,
    heuteAbgehakt: gesetzt.has(heuteS),
    streak,
    vorbei: c.beendet || tagNr > c.tage,
  };
}

export function alleStatus(db: DB, heute = new Date()): { aktiv: ChallengeStatus[]; vorbei: ChallengeStatus[] } {
  const alle = leseChallenges(db).map((c) => challengeStatus(c, heute));
  return {
    aktiv: alle.filter((s) => !s.vorbei),
    vorbei: alle.filter((s) => s.vorbei).sort((a, b) => b.c.start.localeCompare(a.c.start)),
  };
}

/* — Mutatoren — */

export function starteChallenge(titel: string, icon: string, tage: number) {
  return (db: DB) => {
    challengesInPlace(db).push({
      id: "ch_" + Math.random().toString(36).slice(2, 10),
      titel: titel.trim() || `${tage}-Tage-Challenge`,
      icon: icon || "🏁",
      tage,
      start: iso(new Date()),
      checks: [],
      beendet: false,
    });
  };
}

export function hakeHeuteAb(id: string, heute = new Date()) {
  return (db: DB) => {
    const c = challengesInPlace(db).find((x) => x.id === id);
    if (!c) return;
    const heuteS = iso(heute);
    const i = c.checks.indexOf(heuteS);
    if (i >= 0) c.checks.splice(i, 1);
    else c.checks.push(heuteS);
  };
}

/* 🤝 500er #364: Team-Modus aktivieren (bzw. Namen ändern). checksB bleibt
 * erhalten — es wird nie still gelöscht. */
export function aktiviereTeam(id: string, nameA: string, nameB: string) {
  return (db: DB) => {
    const c = challengesInPlace(db).find((x) => x.id === id);
    if (!c) return;
    c.team = {
      nameA: nameA.trim() || "Spieler A",
      nameB: nameB.trim() || "Spieler B",
      checksB: c.team?.checksB ?? [],
    };
  };
}

/** 🤝 #364: Abhaken für Spieler B (Spieler A nutzt weiter hakeHeuteAb). */
export function hakeHeuteAbB(id: string, heute = new Date()) {
  return (db: DB) => {
    const c = challengesInPlace(db).find((x) => x.id === id);
    if (!c?.team) return;
    const heuteS = iso(heute);
    const i = c.team.checksB.indexOf(heuteS);
    if (i >= 0) c.team.checksB.splice(i, 1);
    else c.team.checksB.push(heuteS);
  };
}

export function beendeChallenge(id: string) {
  return (db: DB) => {
    const c = challengesInPlace(db).find((x) => x.id === id);
    if (c) c.beendet = true;
  };
}

export function loescheChallenge(id: string) {
  return (db: DB) => {
    const arr = challengesInPlace(db);
    const i = arr.findIndex((x) => x.id === id);
    if (i >= 0) {
      inPapierkorb("challenge", String(arr[i].titel ?? ""), arr[i]);
      arr.splice(i, 1);
    }
  };
}
