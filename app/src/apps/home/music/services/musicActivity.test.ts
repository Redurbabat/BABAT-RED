import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => { localStorage.clear(); vi.resetModules(); });
describe("music controls startup signal", () => {
  it("stays quiet for fresh, malformed or empty saved sessions", async () => {
    const { hasMusicActivity, MUSIC_PLAYER_STORAGE_KEY } = await import("./musicActivity");
    expect(hasMusicActivity()).toBe(false);
    for (const stored of ["bad", "null", "{}", '{"index":0,"queue":[]}', '{"index":-1,"queue":[{"id":"a","titel":"A"}]}']) {
      localStorage.setItem(MUSIC_PLAYER_STORAGE_KEY, stored);
      expect(hasMusicActivity()).toBe(false);
    }
  });
  it("keeps a paused saved queue discoverable without initializing an audio engine", async () => {
    const { hasMusicActivity, MUSIC_PLAYER_STORAGE_KEY } = await import("./musicActivity");
    localStorage.setItem(MUSIC_PLAYER_STORAGE_KEY, JSON.stringify({ index: 0, spielt: false, queue: [{ id: "test", titel: "Synthetic audio" }] }));
    expect(hasMusicActivity()).toBe(true);
  });
  it("notifies the shell once and survives a late shell subscription", async () => {
    const { hasMusicActivity, markMusicActivity, MUSIC_ACTIVITY_EVENT } = await import("./musicActivity");
    const heard = vi.fn(); window.addEventListener(MUSIC_ACTIVITY_EVENT, heard);
    try {
      markMusicActivity(); markMusicActivity();
      expect(heard).toHaveBeenCalledTimes(1);
      expect(hasMusicActivity()).toBe(true);
    } finally { window.removeEventListener(MUSIC_ACTIVITY_EVENT, heard); }
  });
});
