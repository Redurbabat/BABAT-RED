import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDefaultDB } from "../../../../database/schema";
import { iso } from "../../../../utils/date";
import { wasserStreak } from "./GesundheitService";
import { berechneHealthOs } from "./HealthOsService";
import { WASSER_ZIEL_ML } from "./GesundheitKonstanten";

describe("gemeinsames Wasserziel", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-25T12:00:00.000Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("ist zentral auf 2000 ml festgelegt", () => {
    expect(WASSER_ZIEL_ML).toBe(2_000);
  });

  it("wasserStreak summiert Tagesereignisse gegen das gemeinsame Ziel", () => {
    const db = createDefaultDB();
    const heute = iso(new Date());
    const gestern = new Date();
    gestern.setDate(gestern.getDate() - 1);
    db.gesundheit.wasser = [
      { date: heute, ml: 750 },
      { date: heute, ml: WASSER_ZIEL_ML - 750 },
      { date: iso(gestern), ml: WASSER_ZIEL_ML - 1 },
    ];

    expect(wasserStreak(db)).toBe(1);
  });

  it("HealthOS summiert mehrere Einträge und bewertet 2000 ml mit 100 Prozent", () => {
    const db = createDefaultDB();
    const heute = iso(new Date());
    db.gesundheit.wasser = [
      { date: heute, ml: 1_250 },
      { date: heute, ml: WASSER_ZIEL_ML - 1_250 },
    ];

    const stand = berechneHealthOs(db);
    expect(stand.waterToday).toBe(WASSER_ZIEL_ML);
    expect(stand.waterScore).toBe(100);
    expect(stand.briefing[0]).toContain(`von ${WASSER_ZIEL_ML} ml`);
    expect(stand.karten.find((karte) => karte.id === "hydration")?.detail)
      .toContain(`Ziel ${WASSER_ZIEL_ML} ml`);
  });
});
