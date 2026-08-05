import { describe, it, expect, beforeEach } from "vitest";
import { challengeStatistik, challengeAnalyse } from "./ChallengeStatistik";
import { challengeStatus, type ChallengeStatus } from "./ChallengeService";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, LernChallenge } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";

/* 🏁 RED Challenges — Unit-Tests der reinen Statistik-/Analyse-Ableitungen.
 * Fest injiziertes `heute` (LOKAL 18.07.2026); Erwartungswerte per Hand aus
 * der Logik in ChallengeStatistik.ts abgeleitet. Nur ASCII-Anfuehrungszeichen. */

const HEUTE = new Date(2026, 6, 18); // lokal: 2026-07-18

function mkChallenge(over: Partial<LernChallenge> = {}): LernChallenge {
  return {
    id: "ch_test",
    titel: "Test",
    icon: "🏁",
    tage: 30,
    start: "2026-07-18",
    checks: [],
    beendet: false,
    ...over,
  };
}

function dbMit(challenges: LernChallenge[]): DB {
  const db = createDefaultDB();
  ros(db).challenges = challenges;
  return db;
}

/** Direkt konstruierter Status fuer die reinen Analyse-Randfaelle. */
function mkStatus(f: {
  tagNr: number; erledigt: number; pct: number; tage?: number; vorbei?: boolean;
}): ChallengeStatus {
  return {
    c: mkChallenge({ tage: f.tage ?? 30 }),
    tagNr: f.tagNr,
    erledigt: f.erledigt,
    pct: f.pct,
    heuteAbgehakt: false,
    streak: 0,
    vorbei: f.vorbei ?? false,
  };
}

beforeEach(() => localStorage.clear());

describe("challengeStatistik", () => {
  it("liefert lauter Nullen fuer eine frische DB ohne Challenges", () => {
    expect(challengeStatistik(createDefaultDB(), HEUTE)).toEqual({
      aktiv: 0,
      vorbei: 0,
      abgeschlossen: 0,
      heuteOffen: 0,
      heuteErledigt: 0,
      laengsteStreak: 0,
      gesamtCheckins: 0,
      erfolgsquote: 0,
    });
  });

  it("aggregiert aktiv/vorbei/streak/checkins ueber einen gemischten Bestand", () => {
    const db = dbMit([
      // A: aktiv, heute abgehakt, 3er-Streak
      mkChallenge({ id: "A", start: "2026-07-16", tage: 30, checks: ["2026-07-16", "2026-07-17", "2026-07-18"] }),
      // B: aktiv, heute offen, 2er-Streak
      mkChallenge({ id: "B", start: "2026-07-16", tage: 30, checks: ["2026-07-16", "2026-07-17"] }),
      // C: vorbei (abgelaufen), Ziel erreicht (2/2)
      mkChallenge({ id: "C", start: "2026-06-01", tage: 2, checks: ["2026-06-01", "2026-06-02"] }),
      // D: vorbei (beendet), Ziel verfehlt (1/30)
      mkChallenge({ id: "D", start: "2026-07-15", tage: 30, beendet: true, checks: ["2026-07-15"] }),
    ]);
    const g = challengeStatistik(db, HEUTE);
    expect(g.aktiv).toBe(2);
    expect(g.vorbei).toBe(2);
    expect(g.abgeschlossen).toBe(1);       // nur C erreicht das Ziel
    expect(g.heuteOffen).toBe(1);          // B
    expect(g.heuteErledigt).toBe(1);       // A
    expect(g.laengsteStreak).toBe(3);      // A
    expect(g.gesamtCheckins).toBe(8);      // 3 + 2 + 2 + 1
    expect(g.erfolgsquote).toBe(50);       // 1 von 2 vorbei erreichte das Ziel
  });

  it("erfolgsquote bleibt 0, wenn es keine vorbei-Challenges gibt", () => {
    const db = dbMit([mkChallenge({ id: "A", start: "2026-07-18", tage: 30, checks: [] })]);
    const g = challengeStatistik(db, HEUTE);
    expect(g.aktiv).toBe(1);
    expect(g.vorbei).toBe(0);
    expect(g.erfolgsquote).toBe(0);
    expect(g.heuteOffen).toBe(1);
  });
});

describe("challengeAnalyse", () => {
  it("frisch heute + heute abgehakt (3/3 Tage): 100 % Konsistenz, auf Kurs, naechste Marke 25", () => {
    const s = challengeStatus(
      mkChallenge({ start: "2026-07-16", tage: 30, checks: ["2026-07-16", "2026-07-17", "2026-07-18"] }),
      HEUTE,
    );
    const a = challengeAnalyse(s);
    expect(a.konsistenz).toBe(100);
    expect(a.aufKurs).toBe(true);
    expect(a.verbleibendeCheckins).toBe(27); // 30 - 3
    expect(a.naechsterMeilenstein).toBe(25); // pct 10 < 25
  });

  it("Luecke (2 von 3 Tagen): 67 % Konsistenz, nicht auf Kurs", () => {
    const s = challengeStatus(
      mkChallenge({ start: "2026-07-16", tage: 30, checks: ["2026-07-16", "2026-07-17"] }),
      HEUTE,
    );
    const a = challengeAnalyse(s);
    expect(a.konsistenz).toBe(67); // round(2/3*100)
    expect(a.aufKurs).toBe(false);
    expect(a.verbleibendeCheckins).toBe(28);
    expect(a.naechsterMeilenstein).toBe(25);
  });

  it("Ziel im Zeitfenster erreicht (pct 100, aktiv): kein Meilenstein mehr, 0 Check-ins offen", () => {
    const s = challengeStatus(
      mkChallenge({ start: "2026-07-16", tage: 3, checks: ["2026-07-16", "2026-07-17", "2026-07-18"] }),
      HEUTE,
    );
    expect(s.vorbei).toBe(false);
    expect(s.pct).toBe(100);
    const a = challengeAnalyse(s);
    expect(a.naechsterMeilenstein).toBe(null);
    expect(a.konsistenz).toBe(100);
    expect(a.verbleibendeCheckins).toBe(0);
  });

  it("vorbei-Challenge: kein Meilenstein, Konsistenz aus min(tagNr, tage)", () => {
    const s = challengeStatus(mkChallenge({ start: "2026-06-01", tage: 30, checks: [] }), HEUTE);
    expect(s.vorbei).toBe(true);
    const a = challengeAnalyse(s);
    expect(a.naechsterMeilenstein).toBe(null);
    expect(a.konsistenz).toBe(0); // 0 erledigt
    expect(a.verbleibendeCheckins).toBe(30);
  });

  it("Meilenstein-Grenzen: pct 50 -> 75, verbleibende Check-ins korrekt", () => {
    const a = challengeAnalyse(mkStatus({ tagNr: 5, erledigt: 5, pct: 50, tage: 10 }));
    expect(a.naechsterMeilenstein).toBe(75);
    expect(a.konsistenz).toBe(100); // 5/5
    expect(a.verbleibendeCheckins).toBe(5); // 10 - 5
  });

  it("vorbei mit halber Konsistenz (2/4): kein Meilenstein, aufKurs false", () => {
    const a = challengeAnalyse(mkStatus({ tagNr: 4, erledigt: 2, pct: 50, tage: 10, vorbei: true }));
    expect(a.naechsterMeilenstein).toBe(null);
    expect(a.konsistenz).toBe(50); // round(2/4*100)
    expect(a.aufKurs).toBe(false);
    expect(a.verbleibendeCheckins).toBe(8);
  });
});
