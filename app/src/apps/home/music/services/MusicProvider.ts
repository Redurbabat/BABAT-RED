import type { DB, MusicProviderId } from "../../../../database/schema";
import type { MusicTrack, MusicPlaylist, NowPlaying } from "./types";

/* ============================================================
 * 🎵 MusicProvider — die EINE Abstraktion für alle Quellen.
 * So bleibt die UI identisch, egal ob Spotify oder YouTube dahinter steht.
 * Verbindung/Wiedergabe laufen NUR über die offiziellen APIs (OAuth-Login,
 * kein Passwort-Klau, kein Download/Rip). Block 1 liefert die Abstraktion +
 * Konfigurations-/Verbindungsstatus; echter Login/Playback folgt in Block 2–4.
 * ============================================================ */
export interface MusicProvider {
  readonly id: MusicProviderId;
  readonly name: string;
  readonly icon: string;
  /** Sind die nötigen Zugangsdaten (Env-Var) gesetzt? */
  konfiguriert(): boolean;
  /** Ist ein Konto verbunden (gültiger Token in redOs.music)? */
  istVerbunden(db: DB): boolean;
  /** Anzeigename des verbundenen Kontos (falls bekannt). */
  konto(db: DB): string | undefined;
  /** Kurze Einrichtungs-Anleitung, wenn nicht konfiguriert. */
  einrichtung(): string;
  /** OAuth-Login starten (Block 2/3). Wirft, solange nicht implementiert. */
  connect(): Promise<void>;
  /** Verbindung lösen (Mutator). */
  trennen(): (db: DB) => void;
  /** Playlists des verbundenen Kontos laden (Block 2/3). */
  getPlaylists(db: DB): Promise<MusicPlaylist[]>;
  /** Songs einer Playlist laden (Block 2/3). */
  getTracks(db: DB, playlistId: string): Promise<MusicTrack[]>;
  /** Wiedergabe starten (Block 2/3). */
  play(db: DB, track?: MusicTrack): Promise<void>;
  /** Pause (Block 2/3). */
  pause(): Promise<void>;
  /** Nächster Titel (Block 2/3). */
  next(): Promise<void>;
  /** Aktueller Wiedergabe-Zustand (Block 2/3). */
  nowPlaying(db: DB): Promise<NowPlaying>;
}

/* ---- Konfiguration aus Cloudflare-Build-Variablen (VITE_-Präfix), NIE aus der DB ----
 * API-Keys/Client-IDs kommen ausschließlich aus der Build-/Deploy-Umgebung.
 * Fehlen sie, meldet der Provider ehrlich „nicht konfiguriert". */
export const musicEnv = {
  spotifyClientId: (import.meta.env.VITE_SPOTIFY_CLIENT_ID as string | undefined) || "",
  youtubeApiKey: (import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined) || "",
};

/** Redirect-Ziel für den OAuth-Callback (Block 2): aktuelle Origin + /react/. */
export function redirectUri(): string {
  return (typeof window !== "undefined" ? window.location.origin : "") + "/react/";
}
