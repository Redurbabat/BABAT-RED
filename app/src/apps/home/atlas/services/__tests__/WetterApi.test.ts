import { describe, it, expect, vi, afterEach } from "vitest";
import { punktWetter, wetterCacheLeeren } from "../WetterApi";

afterEach(() => {
  wetterCacheLeeren();
  vi.restoreAllMocks();
});

describe("WetterApi — punktWetter (AT-098)", () => {
  it("mappt open-meteo-Antwort auf tempC/Zustand/Wind/Regen", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ current: { temperature_2m: 21.6, weather_code: 0, wind_speed_10m: 12.4 }, daily: { precipitation_probability_max: [10] } }),
    }));
    const w = await punktWetter(46.95, 7.44); // Bern
    expect(w.tempC).toBe(22);
    expect(w.zustand).toBe("Sonnig");
    expect(w.ico).toBe("☀️");
    expect(w.windKmh).toBe(12);
    expect(w.regenProzent).toBe(10);
  });

  it("cached je Ort (zweiter Aufruf ohne neuen Request)", async () => {
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ current: { temperature_2m: 5, weather_code: 3, wind_speed_10m: 8 }, daily: { precipitation_probability_max: [40] } }) });
    vi.stubGlobal("fetch", f);
    await punktWetter(1, 2);
    await punktWetter(1, 2);
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("wirft bei HTTP-Fehler (Aufrufer zeigt Fallback)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }));
    await expect(punktWetter(9, 9)).rejects.toThrow();
  });
});
