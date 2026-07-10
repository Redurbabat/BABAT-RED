import type { DB } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import type { MusicProvider } from "./MusicProvider";
import { musicEnv, redirectUri } from "./MusicProvider";
import type { MusicTrack, MusicPlaylist, NowPlaying } from "./types";

/* ============================================================
 * 🟢 SpotifyProvider — offizielle Spotify Web API + Web Playback SDK.
 * Block 1: Konfiguration/Verbindungsstatus + ehrliche Einrichtung.
 * Block 2: OAuth-PKCE-Login, Playlists laden, Web Playback SDK (braucht
 * Spotify Premium — API-Vorgabe, keine Umgehung), 30-s-Vorschau als Fallback.
 * Wir speichern KEINE Audiodateien, streamen nichts selbst.
 * ============================================================ */
export const spotifyProvider: MusicProvider = {
  id: "spotify",
  name: "Spotify",
  icon: "🟢",
  konfiguriert: () => !!musicEnv.spotifyClientId,
  istVerbunden: (db) => !!leseRedOs(db).music?.spotify?.verbunden,
  konto: (db) => leseRedOs(db).music?.spotify?.nutzer,
  einrichtung: () =>
    "Spotify-App im Developer-Dashboard anlegen, die Client-ID als VITE_SPOTIFY_CLIENT_ID in den Vercel-Env-Vars setzen und diese Redirect-URI eintragen: " +
    redirectUri() +
    " — Vollwiedergabe braucht Spotify Premium (API-Vorgabe).",
  connect: async () => {
    // Der OAuth-PKCE-Login wird in Block 2 implementiert.
    throw new Error("Spotify-Login (OAuth-PKCE) folgt in Block 2.");
  },
  trennen: () => (db: DB) => {
    const r = ros(db);
    if (!r.music) r.music = {};
    r.music.spotify = { verbunden: false };
    if (r.music.aktiv === "spotify") r.music.aktiv = undefined;
  },
  getPlaylists: async (): Promise<MusicPlaylist[]> => [],
  getTracks: async (): Promise<MusicTrack[]> => [],
  play: async () => {
    throw new Error("Wiedergabe folgt in Block 2 (Web Playback SDK, Spotify Premium).");
  },
  pause: async () => {},
  next: async () => {},
  nowPlaying: async (): Promise<NowPlaying> => ({ track: null, spielt: false }),
};
