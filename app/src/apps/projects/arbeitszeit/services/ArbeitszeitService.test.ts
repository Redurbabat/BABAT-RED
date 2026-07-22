import { describe, expect, it } from "vitest";
import {
  parseHHMM, nettoMinuten, formatStd, dezimalStd, wocheNetto,
  ueberzeitMinuten, formatDiff, leereWoche, WOCHENTAGE,
} from "./ArbeitszeitService";

describe("ArbeitszeitService", () => {
  it("parseHHMM prüft Grenzen", () => {
    expect(parseHHMM("08:30")).toBe(510);
    expect(parseHHMM("0:05")).toBe(5);
    expect(parseHHMM("24:00")).toBeNull();
    expect(parseHHMM("8:60")).toBeNull();
    expect(parseHHMM("acht")).toBeNull();
  });

  it("nettoMinuten mit Pause und über Mitternacht", () => {
    expect(nettoMinuten("08:00", "17:00", 60)).toBe(480);  // 9h − 1h Pause = 8h
    expect(nettoMinuten("22:00", "06:00", 30)).toBe(450);  // Nachtschicht 8h − 30min
    expect(nettoMinuten("", "17:00", 0)).toBeNull();
    expect(nettoMinuten("10:00", "10:20", 30)).toBe(0);    // nie negativ
  });

  it("formatStd / dezimalStd", () => {
    expect(formatStd(504)).toBe("8:24 h");
    expect(dezimalStd(504)).toBe(8.4);
  });

  it("wocheNetto summiert gültige Tage", () => {
    const woche = leereWoche();
    woche[0] = { tag: "Mo", start: "08:00", ende: "17:00", pauseMin: 60 };
    woche[1] = { tag: "Di", start: "08:00", ende: "12:00", pauseMin: 0 };
    expect(wocheNetto(woche)).toBe(480 + 240);
  });

  it("ueberzeit + formatDiff", () => {
    expect(ueberzeitMinuten(510, 8)).toBe(30);          // 8:30 ist − 8:00 soll
    expect(formatDiff(30)).toBe("+0:30 h");
    expect(formatDiff(-45)).toBe("−0:45 h");
  });

  it("leereWoche hat 7 Tage in Reihenfolge", () => {
    expect(leereWoche().map((t) => t.tag)).toEqual(WOCHENTAGE);
  });
});
