import { describe, expect, it, vi } from "vitest";
import { KiFehler, istTransienterNetzfehler, mitRetry } from "./OllamaService";

describe("istTransienterNetzfehler", () => {
  it("is true only for KiFehler with art netzwerk", () => {
    expect(istTransienterNetzfehler(new KiFehler("netzwerk", "x"))).toBe(true);
    expect(istTransienterNetzfehler(new KiFehler("auth", "x"))).toBe(false);
    expect(istTransienterNetzfehler(new KiFehler("leer", "x"))).toBe(false);
    expect(istTransienterNetzfehler(new Error("nicht erreichbar"))).toBe(false);
    expect(istTransienterNetzfehler("irgendwas")).toBe(false);
  });
});

describe("mitRetry", () => {
  it("returns the result immediately on success without retrying", async () => {
    const versuch = vi.fn().mockResolvedValue("ok");
    const out = await mitRetry(versuch, () => false);
    expect(out).toBe("ok");
    expect(versuch).toHaveBeenCalledTimes(1);
  });

  it("retries a transient network error up to maxVersuche, then succeeds", async () => {
    const versuch = vi
      .fn()
      .mockRejectedValueOnce(new KiFehler("netzwerk", "weg"))
      .mockRejectedValueOnce(new KiFehler("netzwerk", "weg"))
      .mockResolvedValue("ok nach retry");
    const out = await mitRetry(versuch, () => false, 3);
    expect(out).toBe("ok nach retry");
    expect(versuch).toHaveBeenCalledTimes(3);
  });

  it("does not retry a non-network KiFehler (auth)", async () => {
    const versuch = vi.fn().mockRejectedValue(new KiFehler("auth", "Schlüssel ungültig"));
    await expect(mitRetry(versuch, () => false, 3)).rejects.toThrow("Schlüssel ungültig");
    expect(versuch).toHaveBeenCalledTimes(1);
  });

  it("stops retrying once a stream has already emitted a token", async () => {
    const versuch = vi.fn().mockRejectedValue(new KiFehler("netzwerk", "weg"));
    await expect(mitRetry(versuch, () => true, 3)).rejects.toThrow("weg");
    expect(versuch).toHaveBeenCalledTimes(1);
  });

  it("gives up after maxVersuche attempts and throws the last error", async () => {
    const versuch = vi.fn().mockRejectedValue(new KiFehler("netzwerk", "immer weg"));
    await expect(mitRetry(versuch, () => false, 3)).rejects.toThrow("immer weg");
    expect(versuch).toHaveBeenCalledTimes(3);
  });
});
