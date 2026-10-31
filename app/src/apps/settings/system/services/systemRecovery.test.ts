import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { leseEreignisse, logEreignis } from "./systemEreignisse";
import { quittiereAbsturz, starteCrashWacht, warAbsturz } from "./crashWacht";

let stop: (() => void) | undefined;
beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
afterEach(() => { stop?.(); stop = undefined; vi.restoreAllMocks(); });
describe("PR #397: safe local recovery", () => {
  it("does not flag a normal new tab even if shared legacy state says running", () => {
    localStorage.setItem("redOs.lief", "1");
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([{ type: "navigate" }] as PerformanceNavigationTiming[]);
    stop = starteCrashWacht();
    expect(warAbsturz()).toBeNull();
    expect(localStorage.getItem("redOs.lief")).toBe("1");
  });
  it("qualifies an unclean reload and acknowledges without touching data", () => {
    sessionStorage.setItem("redOs.sitzung.lief", "aktiv");
    localStorage.setItem("meinOrganizer_v4", "synthetic-data");
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([{ type: "reload" }] as PerformanceNavigationTiming[]);
    stop = starteCrashWacht();
    expect(warAbsturz()).not.toBeNull();
    expect(leseEreignisse()[0].text).toBe("Möglicherweise unerwartetes Sitzungsende");
    quittiereAbsturz();
    expect(warAbsturz()).toBeNull();
    expect(localStorage.getItem("meinOrganizer_v4")).toBe("synthetic-data");
    window.dispatchEvent(new Event("pagehide"));
    expect(sessionStorage.getItem("redOs.sitzung.lief")).toBe("sauber");
  });
  it("an ordinary clean reload is not a crash; start/stop can repeat", () => {
    vi.spyOn(performance, "getEntriesByType").mockReturnValue([{ type: "reload" }] as PerformanceNavigationTiming[]);
    const first = starteCrashWacht(); first();
    stop = starteCrashWacht();
    expect(warAbsturz()).toBeNull();
  });
  it("validates, caps and deduplicates only fixed non-personal messages", () => {
    vi.useFakeTimers();
    try {
      for (let i = 0; i < 40; i++) { logEreignis("Systemcheck abgeschlossen"); vi.advanceTimersByTime(3000); }
      expect(leseEreignisse()).toHaveLength(30);
      logEreignis("Cache geleert"); logEreignis("Cache geleert");
      expect(leseEreignisse().filter(e => e.text === "Cache geleert")).toHaveLength(1);
      localStorage.setItem("redOs.systemEreignisse", JSON.stringify([{ text: "private note title", zeit: new Date().toISOString() }, null]));
      expect(leseEreignisse()).toEqual([]);
    } finally { vi.useRealTimers(); }
  });
});
