/** A payload-free signal: the shell loads audio controls only when they are needed. */
export const MUSIC_ACTIVITY_EVENT = "red-music-activity";
export const MUSIC_PLAYER_STORAGE_KEY = "redOs.musikPlayer";
let activated = false;

export function markMusicActivity(): void {
  if (activated) return;
  activated = true;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(MUSIC_ACTIVITY_EVENT));
}

/** Preserve the existing paused-queue restore on startup, without loading an engine. */
export function hasMusicActivity(): boolean {
  if (activated) return true;
  try {
    const stored = JSON.parse(localStorage.getItem(MUSIC_PLAYER_STORAGE_KEY) ?? "null");
    return !!stored && typeof stored.index === "number" && stored.index >= 0
      && Array.isArray(stored.queue) && stored.queue.some((track: unknown) =>
        !!track && typeof track === "object" && "id" in track && "titel" in track && track.id && track.titel);
  } catch {
    return false;
  }
}
