import { describe, expect, it } from "vitest";
import { formatZeit, formatStoppuhr, parseZeit, pomodoroPlan, planDauer } from "./TimerService";

describe("TimerService", () => {
  it("formatZeit: MM:SS und H:MM:SS", () => {
    expect(formatZeit(0)).toBe("00:00");
    expect(formatZeit(90_000)).toBe("01:30");
    expect(formatZeit(3_661_000)).toBe("1:01:01");
    expect(formatZeit(-500)).toBe("00:00");
  });

  it("formatStoppuhr mit Hundertstel", () => {
    expect(formatStoppuhr(1_230)).toBe("00:01.23");
  });

  it("parseZeit erkennt Zahl/Doppelpunkt/Einheiten", () => {
    expect(parseZeit("25")).toBe(1500);        // Minuten
    expect(parseZeit("1:30")).toBe(90);        // m:ss
    expect(parseZeit("1:00:00")).toBe(3600);   // h:mm:ss
    expect(parseZeit("90s")).toBe(90);
    expect(parseZeit("1h30m")).toBe(5400);
    expect(parseZeit("25 min")).toBe(1500);
    expect(parseZeit("quatsch")).toBe(0);
  });

  it("pomodoroPlan: 4 Runden → 8 Phasen, letzte Pause lang", () => {
    const p = pomodoroPlan({ runden: 4 });
    expect(p).toHaveLength(8);
    expect(p[0]).toEqual({ art: "arbeit", label: "Fokus 1/4", sekunden: 1500 });
    expect(p[7].art).toBe("lang");
    expect(p[1].art).toBe("kurz");
  });

  it("pomodoroPlan klemmt Runden und Minuten", () => {
    expect(pomodoroPlan({ runden: 99 })).toHaveLength(24); // max 12 Runden
    expect(pomodoroPlan({ arbeitMin: 0 })[0].sekunden).toBe(60); // min 1 Minute
  });

  it("planDauer summiert Sekunden", () => {
    expect(planDauer(pomodoroPlan({ arbeitMin: 25, kurzMin: 5, langMin: 15, runden: 4 })))
      .toBe(4 * 1500 + 3 * 300 + 900);
  });
});
