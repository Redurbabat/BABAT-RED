import type { MusicProviderId } from "../../../../database/schema";

/* ============================================================
 * 🎵 Team Musik — gemeinsame Typen für beide Quellen (Spotify/YouTube).
 * Die UI arbeitet NUR mit diesen Typen, egal welcher Provider dahinter steht.
 * ============================================================ */
export interface MusicTrack {
  id: string;
  titel: string;
  interpret?: string;
  cover?: string;
  dauerMs?: number;
  quelle: MusicProviderId;
  uri?: string; // Spotify-URI bzw. YouTube-Video-ID
}

export interface MusicPlaylist {
  id: string;
  name: string;
  cover?: string;
  anzahl?: number;
  quelle: MusicProviderId;
}

export interface NowPlaying {
  track: MusicTrack | null;
  spielt: boolean;
  positionMs?: number;
}
