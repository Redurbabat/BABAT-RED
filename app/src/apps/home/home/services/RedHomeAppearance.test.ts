import { describe, expect, it, vi } from "vitest";
import {
  HOME_APPEARANCE_KEY,
  parseHomeAppearance,
  readHomeAppearance,
  saveHomeAppearance,
} from "./RedHomeAppearance";

describe("RED Home – appearance preferences", () => {
  it("defaults to the glass design without discarding the historic calm design", () => {
    expect(parseHomeAppearance(null)).toBe("glas");
    expect(parseHomeAppearance("")).toBe("glas");
    expect(parseHomeAppearance("ungültig")).toBe("glas");
    expect(parseHomeAppearance("ruhig")).toBe("ruhig");
    expect(parseHomeAppearance("glas")).toBe("glas");
  });

  it("round-trips both modes using the existing local storage interface", () => {
    const store = new Map<string, string>();
    const read = () => store.get(HOME_APPEARANCE_KEY) ?? null;
    const write = (key: string, value: string) => { store.set(key, value); };
    expect(readHomeAppearance(read)).toBe("glas");
    expect(saveHomeAppearance("ruhig", write)).toBe(true);
    expect(readHomeAppearance(read)).toBe("ruhig");
    expect(saveHomeAppearance("glas", write)).toBe(true);
    expect(readHomeAppearance(read)).toBe("glas");
    expect(store.size).toBe(1);
  });

  it("keeps the app usable if browser storage is blocked", () => {
    const failingRead = vi.fn((): string => { throw new Error("denied"); });
    const failingWrite = vi.fn((): void => { throw new Error("denied"); });
    expect(readHomeAppearance(failingRead)).toBe("glas");
    expect(saveHomeAppearance("ruhig", failingWrite)).toBe(false);
  });
});
