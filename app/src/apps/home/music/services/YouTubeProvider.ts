import type { DB } from "../../../../database/schema";
import { ros, leseRedOs } from "../../../brain/wissen/services/WissenService";
import type { MusicProvider } from "./MusicProvider";
import { musicEnv } from "./MusicProvider";
import type { MusicTrack, MusicPlaylist, NowPlaying } from "./types";

/* ============================================================
 * 🔴 YouTubeProvider — offizielle YouTube IFrame Player API + Data API.
 * Block 1: Konfiguration/Verbindungsstatus + ehrliche Einrichtung.
 * Block 3: Playlists laden (Data API), IFrame-Player einbetten, Suche, Queue.
 * KEIN Download, kein Rip, kein Audio-Extrahieren (verstößt gegen die YT-AGB) —
 * nur eingebettete Wiedergabe über den offiziellen Player.
 * ============================================================ */
export const youtubeProvider: MusicProvider = {
  id: "youtube",
  name: "YouTube",
  icon: "🔴",
  konfiguriert: () => !!musicEnv.youtubeApiKey,
  istVerbunden: (db) => !!leseRedOs(db).music?.youtube?.verbunden,
  konto: (db) => leseRedOs(db).music?.youtube?.nutzer,
  einrichtung: () =>
    "In der Google Cloud Console die YouTube Data API v3 aktivieren und einen API-Key als VITE_YOUTUBE_API_KEY in den Vercel-Env-Vars setzen. Wiedergabe läuft über den offiziellen IFrame-Player (kein Download/Rip).",
  connect: async () => {
    // Data-API-Verbindung + IFrame-Player folgen in Block 3.
    throw new Error("YouTube-Anbindung folgt in Block 3.");
  },
  trennen: () => (db: DB) => {
    const r = ros(db);
    if (!r.music) r.music = {};
    r.music.youtube = { verbunden: false };
    if (r.music.aktiv === "youtube") r.music.aktiv = undefined;
  },
  getPlaylists: async (): Promise<MusicPlaylist[]> => [],
  getTracks: async (): Promise<MusicTrack[]> => [],
  play: async () => {
    throw new Error("Wiedergabe folgt in Block 3 (IFrame Player API).");
  },
  pause: async () => {},
  next: async () => {},
  nowPlaying: async (): Promise<NowPlaying> => ({ track: null, spielt: false }),
};
