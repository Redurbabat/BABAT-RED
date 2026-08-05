/* ============================================================
 * ▶ YouTube Data API v3 (MEGA-500 K3 #54/#52/#69) — NUR mit Nutzer-Key
 * (VITE_YOUTUBE_API_KEY, Cloudflare-Build-Variable). Ohne Key: ehrlicher Hinweis, der
 * Link-Player funktioniert trotzdem. Quota-Fehler (403) werden sauber
 * gemeldet statt still verschluckt.
 * ============================================================ */
import { musicEnv } from "./MusicProvider";

export interface YtSuchTreffer {
  videoId: string;
  titel: string;
  kanal: string;
  thumb?: string;
}

export function ytKeyVorhanden(): boolean {
  return !!musicEnv.youtubeApiKey;
}

async function ytFetch(pfad: string, params: Record<string, string>): Promise<unknown> {
  const p = new URLSearchParams({ ...params, key: musicEnv.youtubeApiKey });
  const res = await fetch(`https://www.googleapis.com/youtube/v3/${pfad}?${p.toString()}`);
  if (res.status === 403) throw new Error("YouTube-Quota erreicht oder Key ungültig (403) — später erneut versuchen.");
  if (!res.ok) throw new Error(`YouTube-API-Fehler ${res.status}`);
  return res.json();
}

type SearchItem = { id?: { videoId?: string }; snippet?: { title?: string; channelTitle?: string; thumbnails?: { default?: { url?: string } } } };
type PlaylistItem = { snippet?: { title?: string; channelTitle?: string; resourceId?: { videoId?: string }; thumbnails?: { default?: { url?: string } } } };

/** K3 #54: Video-Suche (Musik-Kategorie optional per Suchbegriff). */
export async function ytSuche(q: string): Promise<YtSuchTreffer[]> {
  if (!ytKeyVorhanden()) throw new Error("Kein YouTube-API-Key (VITE_YOUTUBE_API_KEY) hinterlegt.");
  const data = (await ytFetch("search", { part: "snippet", type: "video", maxResults: "10", q })) as { items?: SearchItem[] };
  return (data.items ?? [])
    .filter((i) => i.id?.videoId)
    .map((i) => ({
      videoId: i.id!.videoId!,
      titel: i.snippet?.title ?? i.id!.videoId!,
      kanal: i.snippet?.channelTitle ?? "",
      thumb: i.snippet?.thumbnails?.default?.url,
    }));
}

/** K3 #52/#62: Videos einer öffentlichen Playlist (für die lokale Merkliste). */
export async function ytPlaylistVideos(playlistId: string): Promise<YtSuchTreffer[]> {
  if (!ytKeyVorhanden()) throw new Error("Kein YouTube-API-Key (VITE_YOUTUBE_API_KEY) hinterlegt.");
  const data = (await ytFetch("playlistItems", { part: "snippet", maxResults: "50", playlistId })) as { items?: PlaylistItem[] };
  return (data.items ?? [])
    .filter((i) => i.snippet?.resourceId?.videoId)
    .map((i) => ({
      videoId: i.snippet!.resourceId!.videoId!,
      titel: i.snippet?.title ?? "",
      kanal: i.snippet?.channelTitle ?? "",
      thumb: i.snippet?.thumbnails?.default?.url,
    }));
}
