import { describe, it, expect, beforeEach } from "vitest";
import {
  leseChallenges,
  challengeStatus,
  alleStatus,
  starteChallenge,
  hakeHeuteAb,
  beendeChallenge,
  loescheChallenge,
} from "./ChallengeService";
import { createDefaultDB } from "../../../../database/schema";
import type { DB, LernChallenge } from "../../../../database/schema";
import { ros } from "../../../brain/wissen/services/WissenService";
import { lesePapierkorb } from "../../../settings/papierkorb/services/PapierkorbService";
import { iso } from "../../../../utils/date";

/* 🏁 RED Challenges — Unit-Tests der reinen/deterministischen Funktionen.
 * Datums-/Streak-Logik mit fest injiziertem `heute` (LOKAL 18.07.2026);
 * Mutatoren gegen eine frische createDefaultDB() (redOs self-heal via ros). */

const HEUTE = new Date(2026, 6, 18); // lokal: 2026-07-18
const HEUTE_S = iso(HEUTE); // "2026-07-18"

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

/** Frische DB mit gesetzten Challenges (für Lese-/Mutator-Tests). */
function dbMit(challenges: LernChallenge[]): DB {
  const db = createDefaultDB();
  ros(db).challenges = challenges;
  return db;
}

beforeEach(() => localStorage.clear());

describe("leseChallenges", () => {
  it("liefert [] für eine frische DB (kein redOs.challenges)", () => {
    expect(leseChallenges(createDefaultDB())).toEqual([]);
  });

  it("liefert die gesetzten Challenges zurück", () => {
    const db = dbMit([mkChallenge({ id: "a" }), mkChallenge({ id: "b" })]);
    const liste = leseChallenges(db);
    expect(liste).toHaveLength(2);
    expect(liste.map((c) => c.id)).toEqual(["a", "b"]);
  });
});

describe("challengeStatus", () => {
  it("frisch heute gestartet: Tag 1, 0 %, kein Streak, nicht vorbei", () => {
    const s = challengeStatus(mkChallenge({ start: "2026-07-18", checks: [] }), HEUTE);
    expect(s.tagNr).toBe(1);
    expect(s.erledigt).toBe(0);
    expect(s.pct).toBe(0);
    expect(s.heuteAbgehakt).toBe(false);
    expect(s.streak).toBe(0);
    expect(s.vorbei).toBe(false);
  });

  it("3-Tage-Streak inkl. heute: tagNr/erledigt/pct/streak korrekt", () => {
    const s = challengeStatus(
      mkChallenge({ start: "2026-07-16", checks: ["2026-07-16", "2026-07-17", "2026-07-18"] }),
      HEUTE,
    );
    expect(s.tagNr).toBe(3); // 2 Tage Abstand + 1
    expect(s.erledigt).toBe(3);
    expect(s.pct).toBe(10); // round(3/30*100)
    expect(s.heuteAbgehakt).toBe(true);
    expect(s.streak).toBe(3);
    expect(s.vorbei).toBe(false);
  });

  it("heute offen, gestern abgehakt: Streak zählt ab gestern", () => {
    const s = challengeStatus(
      mkChallenge({ start: "2026-07-16", checks: ["2026-07-16", "2026-07-17"] }),
      HEUTE,
    );
    expect(s.heuteAbgehakt).toBe(false);
    expect(s.streak).toBe(2);
    expect(s.pct).toBe(7); // round(2/30*100) = round(6.66)
  });

  it("Zeitraum abgelaufen (tagNr > tage) → vorbei", () => {
    const s = challengeStatus(mkChallenge({ start: "2026-06-01", tage: 30, checks: [] }), HEUTE);
    expect(s.tagNr).toBe(48); // 47 Tage Abstand + 1
    expect(s.vorbei).toBe(true);
  });

  it("beendet=true → vorbei, auch wenn Zeitraum noch läuft", () => {
    const s = challengeStatus(mkChallenge({ start: "2026-07-18", beendet: true }), HEUTE);
    expect(s.tagNr).toBe(1);
    expect(s.vorbei).toBe(true);
  });

  it("pct wird bei 100 % gedeckelt", () => {
    const s = challengeStatus(
      mkChallenge({ start: "2026-07-17", tage: 1, checks: ["2026-07-17", "2026-07-18"] }),
      HEUTE,
    );
    expect(s.pct).toBe(100); // min(100, round(2/1*100))
  });
});

describe("alleStatus", () => {
  it("trennt aktiv/vorbei und sortiert vorbei nach start absteigend", () => {
    const db = dbMit([
      mkChallenge({ id: "aktiv", start: "2026-07-18", tage: 30 }),
      mkChallenge({ id: "abgelaufen", start: "2026-06-01", tage: 30 }),
      mkChallenge({ id: "beendet", start: "2026-07-10", beendet: true }),
    ]);
    const { aktiv, vorbei } = alleStatus(db, HEUTE);
    expect(aktiv.map((s) => s.c.id)).toEqual(["aktiv"]);
    // absteigend nach start: 2026-07-10 (beendet) vor 2026-06-01 (abgelaufen)
    expect(vorbei.map((s) => s.c.id)).toEqual(["beendet", "abgelaufen"]);
  });
});

describe("starteChallenge (Mutator)", () => {
  it("legt eine Challenge an, trimmt den Titel, setzt Startdatum/Defaults", () => {
    const db = createDefaultDB();
    starteChallenge("  Meine Challenge  ", "🎯", 60)(db);
    const liste = leseChallenges(db);
    expect(liste).toHaveLength(1);
    const c = liste[0];
    expect(c.titel).toBe("Meine Challenge");
    expect(c.icon).toBe("🎯");
    expect(c.tage).toBe(60);
    expect(c.checks).toEqual([]);
    expect(c.beendet).toBe(false);
    expect(c.id.startsWith("ch_")).toBe(true);
    expect(c.start).toBe(iso(new Date())); // heutiges lokales Datum
  });

  it("nutzt Fallback-Titel und Fallback-Icon bei leerer Eingabe", () => {
    const db = createDefaultDB();
    starteChallenge("   ", "", 30)(db);
    const c = leseChallenges(db)[0];
    expect(c.titel).toBe("30-Tage-Challenge");
    expect(c.icon).toBe("🏁");
  });
});

describe("hakeHeuteAb (Mutator, Toggle)", () => {
  it("hakt heute ab und wieder aus (Toggle)", () => {
    const db = dbMit([mkChallenge({ id: "ch_test", checks: [] })]);
    hakeHeuteAb("ch_test", HEUTE)(db);
    expect(leseChallenges(db)[0].checks).toContain(HEUTE_S);

    hakeHeuteAb("ch_test", HEUTE)(db); // erneut → entfernt
    expect(leseChallenges(db)[0].checks).not.toContain(HEUTE_S);
    expect(leseChallenges(db)[0].checks).toHaveLength(0);
  });

  it("tut nichts bei unbekannter id", () => {
    const db = dbMit([mkChallenge({ id: "ch_test", checks: [] })]);
    hakeHeuteAb("gibt-es-nicht", HEUTE)(db);
    expect(leseChallenges(db)[0].checks).toHaveLength(0);
  });
});

describe("beendeChallenge (Mutator)", () => {
  it("setzt beendet=true", () => {
    const db = dbMit([mkChallenge({ id: "ch_test", beendet: false })]);
    beendeChallenge("ch_test")(db);
    expect(leseChallenges(db)[0].beendet).toBe(true);
  });

  it("tut nichts bei unbekannter id", () => {
    const db = dbMit([mkChallenge({ id: "ch_test", beendet: false })]);
    beendeChallenge("gibt-es-nicht")(db);
    expect(leseChallenges(db)[0].beendet).toBe(false);
  });
});

describe("loescheChallenge (Mutator)", () => {
  it("entfernt die Challenge und legt sie in den Papierkorb", () => {
    const db = dbMit([mkChallenge({ id: "ch_test", titel: "Weg damit" })]);
    loescheChallenge("ch_test")(db);
    expect(leseChallenges(db)).toHaveLength(0);

    const korb = lesePapierkorb();
    expect(korb).toHaveLength(1);
    expect(korb[0].typ).toBe("challenge");
    expect(korb[0].titel).toBe("Weg damit");
    expect((korb[0].objekt as { id?: string }).id).toBe("ch_test");
  });

  it("tut nichts bei unbekannter id (kein Papierkorb-Eintrag)", () => {
    const db = dbMit([mkChallenge({ id: "ch_test" })]);
    loescheChallenge("gibt-es-nicht")(db);
    expect(leseChallenges(db)).toHaveLength(1);
    expect(lesePapierkorb()).toHaveLength(0);
  });
});
